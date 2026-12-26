#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — FEUERWERK · MAD DOG PROTOCOL (v7).
 * Requires Node 22+, Python (only for the local static server) and Chrome.
 *   node scripts/verify.mjs
 *   node scripts/verify.mjs --shots docs/screenshots
 *   CHROME_BIN=/path/to/chrome node scripts/verify.mjs
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const ROOT = path.resolve(import.meta.dirname, '..');
const arg = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) {
    const key = argv[i].slice(2);
    if (key === 'help') { console.log('usage: node scripts/verify.mjs [--shots <output-directory>] [--only <substring>]'); process.exit(0); }
    arg[key] = argv[++i];
  }
}
const shotsDir = arg.shots ? path.resolve(process.cwd(), arg.shots) : null;
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
const only = arg.only || process.env.VERIFY_ONLY || '';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

async function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end('method not allowed'); return; }
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      let rel = pathname.replace(/^\/+/, '') || 'index.html';
      if (rel.endsWith('/')) rel += 'index.html';
      const file = path.resolve(ROOT, rel);
      if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end('forbidden'); return; }
      const stat = await fsp.stat(file);
      if (!stat.isFile()) { res.writeHead(404); res.end('not found'); return; }
      const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        const start = range[1] ? Number(range[1]) : 0;
        const end = range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
        if (start > end || start >= stat.size) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); res.end(); return; }
        res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
        if (req.method === 'HEAD') { res.end(); return; }
        fs.createReadStream(file, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(file).pipe(res);
    } catch (err) {
      res.writeHead(err && err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
      res.end(err && err.code === 'ENOENT' ? 'not found' : 'server error');
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}
async function freePort() {
  const srv = net.createServer();
  await new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(0, '127.0.0.1', resolve); });
  const port = srv.address().port;
  await new Promise((resolve) => srv.close(resolve));
  return port;
}
function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error('Chrome/Chromium not found. Set CHROME_BIN.');
  return found;
}

class Browser {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 0;
    this.pending = new Map();
    this.errors = [];
    this.base = '';
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
        return;
      }
      if (!msg.method) return;
      const p = msg.params || {};
      if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push('pageerror: ' + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text));
      } else if (msg.method === 'Runtime.consoleAPICalled' && p.type === 'error') {
        this.errors.push('console.error: ' + (p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (msg.method === 'Log.entryAdded' && p.entry?.level === 'error') {
        if (!/favicon\.ico/.test(p.entry.url || '')) this.errors.push('log: ' + p.entry.text + ' ' + (p.entry.url || ''));
      } else if (msg.method === 'Network.responseReceived') {
        if (p.response?.status >= 400 && p.response.url.startsWith(this.base)) this.errors.push(`HTTP ${p.response.status}: ${p.response.url}`);
      } else if (msg.method === 'Network.loadingFailed' && !p.canceled && p.errorText !== 'net::ERR_ABORTED') {
        this.errors.push(`network: ${p.errorText} ${p.requestId}`);
      }
    };
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (res.exceptionDetails) throw new Error('page JS: ' + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
    return res.result.value;
  }
  async waitFor(expression, timeout = 9000) {
    const until = Date.now() + timeout;
    let lastErr = null;
    while (Date.now() < until) {
      try { if (await this.evaluate(expression)) return; } catch (err) { lastErr = err; }
      await sleep(80);
    }
    throw new Error('waitFor timed out: ' + expression + (lastErr ? ' (' + lastErr.message + ')' : ''));
  }
  async ready(timeout = 14000) {
    await this.waitFor('document.readyState === "complete" && document.documentElement.dataset.ark === "ready"', timeout);
    await this.evaluate('document.fonts.ready.then(() => true)');
    await sleep(100);
  }
  async metrics(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
    await sleep(140);
  }
  async navigate(url) {
    this.base = new URL(url).origin + '/';
    await this.send('Page.navigate', { url });
  }
  async goto(url, { waitBoot = true } = {}) {
    await this.navigate(url);
    await this.ready();
    if (waitBoot) {
      await this.waitFor('(() => { const b = document.getElementById("boot"); return !!b && (b.hidden || getComputedStyle(b).visibility === "hidden"); })()', 9000);
      await sleep(120);
    }
  }
  async click(selector, index = 0) {
    const locate = `(() => {
      const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      const at = document.elementFromPoint(x, y);
      return { x, y, w: Math.round(r.width), h: Math.round(r.height), hit: at ? el.contains(at) || at.contains(el) : false, at: at ? (at.tagName + '.' + at.className) : 'none' };
    })()`;
    await this.evaluate(`(() => { const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}]; if (el) el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); return true; })()`);
    await sleep(140);
    let p = await this.evaluate(locate);
    if (!p || p.at === 'none') { await sleep(260); p = await this.evaluate(locate); }
    if (!p) throw new Error('click target missing: ' + selector);
    if (p.w < 2 || p.h < 2) throw new Error('click target has zero size: ' + selector);
    if (!p.hit) {
      // 3D-transformed cards have an axis-aligned bounding box whose center can
      // fall on the background behind the rotated card. Find a point that is
      // really inside the target, the way a person would click its visible face.
      p = await this.evaluate(`(() => {
        const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        for (let gy = 1; gy <= 15; gy++) for (let gx = 1; gx <= 15; gx++) {
          const x = Math.round(r.left + r.width * gx / 16), y = Math.round(r.top + r.height * gy / 16);
          if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) continue;
          const at = document.elementFromPoint(x, y);
          if (at && el.contains(at)) return { x, y, w: Math.round(r.width), h: Math.round(r.height), hit: true, at: at.tagName };
        }
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), hit: false, at: 'none' };
      })()`);
    }
    if (!p.hit) throw new Error(`click target covered at (${p.x},${p.y}): ${p.at}`);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1 });
    await sleep(35);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(80);
  }
  async key(key, code, keyCode, modifiers = 0) {
    await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers });
  }
  async drag(selector, deltaX, deltaY = 0) {
    await this.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' }); return true; })()`);
    await sleep(160);
    const p = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      const at = document.elementFromPoint(x, y);
      return { x, y, hit: at ? el.contains(at) : false, at: at ? (at.tagName + '.' + at.className) : 'none' };
    })()`);
    if (!p) throw new Error('drag target missing: ' + selector);
    if (!p.hit) throw new Error(`drag target covered at (${p.x},${p.y}): ${p.at}`);
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1 });
    for (let i = 1; i <= 6; i++) {
      await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + Math.round(deltaX * i / 6), y: p.y + Math.round(deltaY * i / 6), buttons: 1 });
      await sleep(18);
    }
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x + deltaX, y: p.y + deltaY, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(160);
  }
  async scrollThrough() {
    return this.evaluate(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const step = Math.max(260, Math.floor(innerHeight * 0.6));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); await sleep(85); }
      window.scrollTo({ top: document.documentElement.scrollHeight, left: 0, behavior: 'instant' }); await sleep(260);
      for (const el of document.querySelectorAll('[data-reveal]:not(.is-in)')) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' }); await sleep(130);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); await sleep(200);
      return { revealed: document.querySelectorAll('[data-reveal].is-in').length, total: document.querySelectorAll('[data-reveal]').length, sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight };
    })()`);
  }
  async forceReveal() {
    await this.evaluate(`(() => { document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return true; })()`);
    await sleep(120);
  }
  async shot(name, full = false) {
    if (!shotsDir) return;
    const params = { format: 'png', fromSurface: true };
    if (full) {
      const lm = await this.send('Page.getLayoutMetrics');
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: 0, width: Math.ceil(lm.cssContentSize.width), height: Math.ceil(lm.cssContentSize.height), scale: 1 };
    }
    const shot = await this.send('Page.captureScreenshot', params);
    fs.writeFileSync(path.join(shotsDir, name), Buffer.from(shot.data, 'base64'));
  }
}

const results = [];
let sectionName = '';
function section(name) { sectionName = name; console.log('\n' + name); }
function assert(condition, message) { if (!condition) throw new Error(message); }
async function check(name, fn) {
  if (only && !name.includes(only)) { console.log('  SKIP  ' + name); return; }
  const started = Date.now();
  let timer = 0;
  try {
    const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('check timed out after 60s')), 60000); });
    const detail = await Promise.race([fn(), limit]);
    results.push({ ok: true, section: sectionName, name });
    console.log(`  PASS  ${name}${detail ? ' — ' + detail : ''} (${Date.now() - started} ms)`);
  } catch (err) {
    results.push({ ok: false, section: sectionName, name, error: err.message });
    console.log(`  FAIL  ${name} — ${err.message}`);
  } finally {
    clearTimeout(timer);
  }
}

const { server, base } = await startServer();
let chrome = null, ws = null, profileDir = null, browser = null;

try {
  section('Static delivery & source invariants');
  await check('v7 entry + every local asset respond 200', async () => {
    const needed = [
      'index.html', 'assets/css/ark.css', 'assets/css/requiem.css', 'assets/css/stage.css', 'assets/css/frame.css',
      'assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'assets/js/requiem.js', 'assets/js/stage.js', 'assets/js/frame.js',
      'assets/fonts/fonts.css', 'assets/fonts/saira-var.woff2',
      'assets/fonts/barlow-condensed-500.woff2', 'assets/fonts/barlow-condensed-600.woff2',
      'assets/fonts/barlow-condensed-700.woff2', 'assets/fonts/barlow-condensed-800.woff2',
      'assets/fonts/jetbrains-mono-400.woff2', 'assets/fonts/jetbrains-mono-500.woff2',
      'assets/fonts/jetbrains-mono-700.woff2', 'assets/fonts/noto-sans-sc-900.woff2',
      'assets/fonts/OFL.txt', 'assets/fonts/Saira-OFL.txt', 'assets/fonts/OFL-barlow-condensed.txt',
      'assets/img/gen/keyvisual.webp', 'assets/img/gen/imperial-capital.webp',
    'assets/img/gen/field-desk.webp', 'assets/img/gen/mad-dog-boot.webp',
    'assets/img/avatar.png', 'assets/img/favicon.svg', 'assets/img/og-cover.png', 'assets/img/wechat-qr.png',
      'assets/audio/juggernaut-scott-buckley.ogg', 'assets/audio/juggernaut-scott-buckley.mp3',
      'scripts/subset-fonts.mjs', 'scripts/noto-sans-sc-900.chars.txt',
    ];
    for (const rel of needed) {
      const r = await fetch(new URL(rel, base));
      assert(r.status === 200, `${rel} returned ${r.status}`);
    }
    return `${needed.length} files`;
  });
  await check('v7 is a single lean terminal: five sections, no operator annex, no legacy framework', async () => {
    const html = read('index.html');
    assert(html.includes('assets/css/ark.css') && html.includes('assets/css/requiem.css') && html.includes('assets/css/stage.css') && html.includes('assets/css/frame.css'), 'v9 css missing');
    assert(html.includes('assets/js/ark.js') && html.includes('assets/js/requiem.js') && html.includes('assets/js/stage.js') && html.includes('assets/js/frame.js'), 'v9 js missing');
    assert(/<title>[^<]*FEUERWERK[^<]*原创干员终端/.test(html), 'v7 title missing');
    assert(/<html lang="zh-CN"/.test(html) && /<h1[\s>]/.test(html), 'missing zh-CN / h1');
    for (const id of ['home', 'records', 'neural', 'notes', 'modules', 'contact']) assert(html.includes(`id="${id}"`), `section missing: ${id}`);
    assert(!html.includes('id="operator"') && !html.includes('id="operator"'), 'operator annex still in index');
    assert(!html.includes('operator-full.webp') && !html.includes('expression-sheet.webp'), 'operator art still linked');
    assert(html.includes('狂犬') && html.includes('MAD DOG') && html.includes('JUGGERNAUT') && html.includes('SCOTT BUCKLEY'), 'v7 boot / score copy missing');
    for (const old of ['assets/css/style.css', 'assets/css/overdrive.css', 'assets/css/field.css', 'assets/css/ashfront.css', 'assets/js/app.js', 'assets/js/atlas.js', 'assets/js/ashfront.js', 'assets/js/warroom.js']) {
      assert(!html.includes(old), `stale dependency still linked: ${old}`);
      assert(!fs.existsSync(path.join(ROOT, old)), `legacy file still in tree: ${old}`);
    }
    return 'HOME → RECORDS → NEURAL → MODULES → CONTACT';
  });
  await check('four original AI visuals only; operator crops and official renders are gone', async () => {
    for (const rel of ['assets/img/gen/keyvisual.webp', 'assets/img/gen/imperial-capital.webp', 'assets/img/gen/field-desk.webp', 'assets/img/gen/mad-dog-boot.webp']) {
      assert(fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).size > 100000, `generated art missing/tiny: ${rel}`);
    }
    for (const gone of ['assets/img/gen/operator-full.webp', 'assets/img/gen/expression-sheet.webp', 'assets/img/tanya-main.webp', 'assets/img/tanya-main-orig.png', 'assets/img/tanya-full.png']) {
      assert(!fs.existsSync(path.join(ROOT, gone)), `obsolete Tanya art still present: ${gone}`);
    }
    const html = read('index.html');
    assert(!/assets\/img\/tanya-/i.test(html), 'official Tanya render referenced in index');
    assert(html.includes('ORIGINAL AI ART') && html.includes('原创 AI 生成同人视觉'), 'generated-art disclosure missing');
    return '4 bespoke images, 0 official renders';
  });
  await check('every local href/src target referenced by index exists', async () => {
    const html = read('index.html');
    const refs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1]);
    const local = [...new Set(refs.filter((u) => !/^(https?:|mailto:|tel:|data:)/i.test(u)))];
    for (const rel of local) assert(fs.existsSync(path.join(ROOT, rel.split('?')[0])), `missing referenced file: ${rel}`);
    return `${local.length} local targets`;
  });
  await check('font stack: 9 active faces, Barlow + Saira + JetBrains + Noto subset, licences kept', async () => {
    const css = read('assets/fonts/fonts.css');
    const faces = (css.match(/@font-face/g) || []).length;
    assert(faces === 9, `expected 9 active faces, found ${faces}`);
    for (const name of ['Barlow Condensed', 'Saira', 'JetBrains Mono', 'Noto Sans SC']) assert(css.includes(name), `font family missing: ${name}`);
    for (const gone of ['Noto Serif SC', 'UnifrakturCook', 'Stardos Stencil', 'Cormorant', 'Special Elite', 'Bebas Neue', 'Anton']) assert(!css.includes(gone), `obsolete font in css: ${gone}`);
    const bytes = fs.statSync(path.join(ROOT, 'assets/fonts/noto-sans-sc-900.woff2')).size;
    assert(bytes > 130000, `CJK subset too small (${bytes} bytes)`);
    return `${faces} faces, Noto subset ${bytes} bytes`;
  });
  await check('JavaScript parses and source has no placeholder markers', async () => {
    for (const rel of ['assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'assets/js/requiem.js', 'scripts/verify.mjs', 'scripts/subset-fonts.mjs']) {
      const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
      assert(r.status === 0, `${rel}: ${(r.stderr || '').split('\n')[0]}`);
    }
    for (const rel of ['index.html', 'assets/css/ark.css', 'assets/css/requiem.css', 'assets/js/ark.js', 'assets/js/requiem.js']) {
      assert(!/\b(TODO|FIXME|Lorem ipsum)\b/i.test(read(rel)), `placeholder text in ${rel}`);
    }
    return 'node --check ×6';
  });
  await check('attribution is explicit: Arknights grammar, original AI fan visuals, CC-BY score, Tanya rights', async () => {
    const html = read('index.html');
    for (const phrase of [
      '设计语法受《明日方舟》及同人实验网站启发',
      '© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会',
      '均为原创 AI 生成同人视觉，未复用官方立绘',
      '《Juggernaut》by Scott Buckley',
      'CC-BY 4.0',
      '与版权方无关联，仅作个人非商业展示',
    ]) assert(html.includes(phrase), `attribution missing: ${phrase}`);
    assert(!html.includes('背景音乐为本站原创合成') && !html.includes('原创合成配乐'), 'stale synthetic-score copy remains in index');
    return 'unofficial fan work; images, music and rights disclosed';
  });

  const chromePath = findChrome();
  const debugPort = await freePort();
  profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife02-v7-'));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--mute-audio', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
  ], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 120 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
    if (!target) await sleep(120);
  }
  assert(target, 'headless Chrome did not expose a page target');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  browser = new Browser(ws);
  for (const domain of ['Page', 'Runtime', 'Network', 'Log']) await browser.send(domain + '.enable');
  await browser.send('Browser.grantPermissions', { origin: new URL(base).origin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {});

  section('Desktop — MAD DOG boot gate, licensed score & hero (1440 × 1000)');
  await browser.metrics(1440, 1000, false);
  await browser.navigate(base + '?verify=boot');
  await browser.ready();
  await check('boot gate opens on the MAD DOG original AI visual with 狂犬 title, warning, tape and skip control', async () => {
    const s = await browser.evaluate(`(() => {
      const b = document.getElementById('boot'), cs = getComputedStyle(b), key = document.querySelector('.md-key');
      return { display: cs.display, vis: cs.visibility, opacity: cs.opacity, cls: b.className, pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0,
        title: document.querySelector('.md-title-cn')?.textContent || '', tag: document.querySelector('.md-title-en')?.textContent || '',
        warning: document.querySelector('.md-warning')?.textContent || '', tape: document.querySelector('.md-tape')?.innerText || '',
        art: (key?.getAttribute('src') || '') + '|' + (key?.naturalWidth || 0), flash: document.querySelector('.md-flash')?.textContent || '', skip: document.getElementById('bootEnter')?.innerText || '' };
    })()`);
    assert(s.display !== 'none' && s.vis === 'visible' && s.opacity > 0.5, 'boot gate not visible: ' + JSON.stringify(s));
    assert(s.cls.includes('boot-md') && /mad-dog-boot\.webp\|\d+/.test(s.art) && !/\|0$/.test(s.art), 'mad-dog visual not active: ' + s.art);
    assert(/狂犬/.test(s.title) && /MAD DOG/.test(s.tag), 'v7 boot title wrong: ' + s.title + '/' + s.tag);
    assert(s.warning.includes('狂犬') && s.tape.includes('TEAR THEM APART'), 'warning / tape copy missing');
    assert(/狂犬/.test(s.flash) && /SKIP/.test(s.skip), 'boot flash or skip label missing');
    assert(s.pct >= 0 && s.pct < 100, 'boot percent should be mid-flight: ' + s.pct);
    if (shotsDir) await browser.shot('boot.png');
    return `${s.pct}% · ${s.title} · ${s.tag.trim()}`;
  });
  await check('boot percent climbs through MAD DOG phases and is progressively disclosed', async () => {
    const a = await browser.evaluate(`(() => { const b = document.getElementById('boot'); return { pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, phase: b.dataset.phase || '', status: document.getElementById('bootStatus')?.textContent || '', bar: (document.getElementById('bootBar') || {}).style.width || '' }; })()`);
    await sleep(850);
    const b = await browser.evaluate(`(() => { const boot = document.getElementById('boot'); return { pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, phase: boot.dataset.phase || '', status: document.getElementById('bootStatus')?.textContent || '', bar: (document.getElementById('bootBar') || {}).style.width || '', leaving: boot.classList.contains('is-leaving') }; })()`);
    assert(b.pct > a.pct || b.pct === 100, `boot percent stalled: ${a.pct} → ${b.pct}`);
    assert(b.phase !== '' && b.bar !== '', 'boot phase / bar hooks missing');
    return `${a.pct}% ${a.status} → ${b.pct}% ${b.status} · phase ${b.phase}`;
  });
  await check('real click on boot skip unlocks page and arms JUGGERNAUT; audio clock advances', async () => {
    await browser.click('#bootEnter');
    await browser.waitFor('(() => { const b = document.getElementById("boot"); return b.hidden || getComputedStyle(b).visibility === "hidden"; })()', 6000);
    await sleep(650);
    const read = () => browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); return { paused: a.paused, ended: a.ended, ct: a.currentTime, dur: a.duration || 0, ready: a.readyState, src: a.currentSrc, vol: a.volume, bgm: document.documentElement.dataset.bgm, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), label: (document.querySelector('#soundBtn .sound-label') || {}).textContent || '', dock: document.getElementById('bgmDock').classList.contains('is-playing'), meta: document.getElementById('bgmMeta').textContent, saved: localStorage.getItem('feuerwerk-bgm'), hero: document.body.classList.contains('hero-in-view') }; })()`);
    const a = await read();
    assert(!a.paused && !a.ended && a.ready >= 2, 'audio did not start after user gesture: ' + JSON.stringify(a));
    assert(/juggernaut-scott-buckley\.(ogg|mp3)$/.test(a.src), 'wrong audio source: ' + a.src);
    assert(a.dur > 218 && a.dur < 226, `audio duration unexpected: ${a.dur}`);
    assert(a.bgm === 'playing' && a.pressed === 'true' && /配乐\s*ON/.test(a.label) && a.saved === 'on', 'score UI/state not synced: ' + JSON.stringify(a));
    assert(/JUGGERNAUT \/\/ SCOTT BUCKLEY/.test(a.meta) && /CC-BY 4\.0/.test(a.meta) && /03:42/.test(a.meta), 'BGM metadata wrong: ' + a.meta);
    assert(a.vol > 0.1 && a.vol <= 0.6, 'unexpected target volume: ' + a.vol);
    await sleep(1050);
    const b = await read();
    assert(b.ct > a.ct + 0.4 && !b.paused, `audio clock not advancing: ${a.ct} → ${b.ct}`);
    return `${a.dur.toFixed(1)}s · ${a.ct.toFixed(2)} → ${b.ct.toFixed(2)}s · vol ${b.vol.toFixed(2)} · saved on`;
  });
  await check('hero is the v9 FIELD FRAME: original art framed and unobstructed, console outside, three scene tabs, no annex', async () => {
    const s = await browser.evaluate(`(() => {
      const stage = document.querySelector('.od-frame'), frame = document.getElementById('odFrame'), inner = document.querySelector('.v9-frame-inner');
      const art = document.querySelector('.v9-frame .od-plate.is-active img'), hud = document.querySelector('.od-hud');
      const plates = Array.from(document.querySelectorAll('.v9-frame .od-plate')), dirs = Array.from(document.querySelectorAll('.od-dir'));
      const fr = frame.getBoundingClientRect(), ir = inner.getBoundingClientRect(), tb = document.querySelector('.topbar').getBoundingClientRect();
      const bar = document.querySelector('.v9-frame-bar').getBoundingClientRect(), con = document.querySelector('.v9-console').getBoundingClientRect();
      const hr = hud.getBoundingClientRect(), cr = document.querySelector('.od-controls').getBoundingClientRect(), ac = document.querySelector('.od-dir.is-active');
      const pts = [[.15, .15], [.5, .5], [.85, .35], [.7, .85]];
      const hit = pts.map(([a, b]) => document.elementsFromPoint(ir.left + ir.width * a, ir.top + ir.height * b).slice(0, 5).map((e) => ({ tag: e.tagName, cls: typeof e.className === 'string' ? e.className : '', inFrame: frame.contains(e), overlay: !!(e.matches && e.matches('.od-hud, .od-hud *, .od-controls, .od-controls *, .v9-frame-bar, .v9-frame-bar *, .v9-zoom, .od-bigkanji, .od-ghost')) })));
      const top = hit.every((list) => list.length && list[0].inFrame && !list.some((x) => x.overlay || /od-hud|od-controls|od-dir|v9-frame-bar|v9-zoom|od-bigkanji|od-ghost|od-scan|od-veil|od-rune|od-slash/.test(x.cls)));
      return {
        plate: stage ? stage.dataset.plate : '', accent: stage ? getComputedStyle(stage).getPropertyValue('--od-accent').trim() : '',
        plates: plates.length, dirs: dirs.map((d) => d.dataset.plate), activeDir: ac ? ac.dataset.plate : '',
        activeBg: ac ? getComputedStyle(ac).backgroundColor : '', activeColor: ac ? getComputedStyle(ac).color : '',
        art: art ? { src: art.getAttribute('src'), w: art.naturalWidth, ok: art.complete } : null,
        hud: { top: Math.round(hr.top), w: Math.round(hr.width), h: Math.round(hr.height), op: parseFloat(getComputedStyle(hud).opacity) || 0, vis: getComputedStyle(hud).visibility, text: hud.innerText, insideFrame: frame.contains(hud) },
        controls: { top: Math.round(cr.top), w: Math.round(cr.width), insideFrame: frame.contains(ac) },
        frame: { top: Math.round(fr.top), bottom: Math.round(fr.bottom), left: Math.round(fr.left), right: Math.round(fr.right), w: Math.round(fr.width), h: Math.round(fr.height) },
        inner: { w: Math.round(ir.width), h: Math.round(ir.height) }, ratio: +(ir.width / ir.height).toFixed(3),
        topbarBottom: Math.round(tb.bottom), barTop: Math.round(bar.top), consoleTop: Math.round(con.top), ih: innerHeight, iw: innerWidth,
        barTitle: document.getElementById('odBarTitle').textContent.trim(), barNo: document.getElementById('odActNo').textContent.trim(),
        overlayInside: !!frame.querySelector('.od-hud, .od-controls, .od-dir, .od-dir-note, .v9-frame-bar, .od-bigkanji, .od-ghost, .od-slash, .od-rune, .od-scan, .od-veil, .od-grain, .od-sweep'),
        hit, top, lightboxOpen: document.getElementById('odLightbox').open,
        h1: (document.querySelector('.od-title')?.innerText || '').replace(/\\s+/g, ''),
        secondary: document.querySelector('.od-actions .btn-line')?.getAttribute('href') || '',
        secs: document.querySelectorAll('.hero-stats .hstat').length, oldPostcard: !!document.querySelector('.hero-postcard'), oldArt: !!document.querySelector('.hero-art'),
        operator: !!document.getElementById('operator'), imgs: Array.from(document.images).map((i) => i.getAttribute('src') || ''),
        reveal: document.querySelectorAll('.hero [data-reveal]').length
      };
    })()`);
    assert(s.plate === 'keyvisual' && s.accent === '#63e5ff' && s.activeDir === 'keyvisual', 'default stage wrong: ' + JSON.stringify(s));
    assert(s.art && s.art.ok && s.art.w > 1000 && /assets\/img\/gen\/keyvisual\.webp$/.test(s.art.src), 'key visual plate missing: ' + JSON.stringify(s.art));
    assert(s.plates === 3 && s.dirs.join(',') === 'keyvisual,maddog,krieg' && s.barTitle === '决战前夜' && s.barNo === 'ACT 01 / 03', 'scene tabs / frame caption wrong: ' + JSON.stringify(s));
    assert(s.activeBg === 'rgb(243, 185, 53)' && s.activeColor === 'rgb(9, 13, 16)', 'active stage tab unreadable: ' + JSON.stringify({ bg: s.activeBg, color: s.activeColor }));
    assert(s.frame.w > 500 && s.frame.h > 380 && Math.abs(s.ratio - 4 / 3) < .025, 'artwork frame is not a complete 4:3 stage: ' + JSON.stringify(s.frame));
    assert(s.topbarBottom <= s.frame.top + 1 && s.frame.bottom <= s.ih && s.frame.left >= 0 && s.frame.right <= s.iw, 'frame not fully inside first viewport: ' + JSON.stringify({ topbar: s.topbarBottom, frame: s.frame, ih: s.ih }));
    assert(!s.overlayInside && s.top && s.hit.every((l) => l.every((x) => x.inFrame || !x.overlay)), 'artwork is covered by hero controls: ' + JSON.stringify(s.hit));
    assert(s.controls.insideFrame === false && s.hud.insideFrame === false && s.consoleTop >= s.frame.bottom && s.barTop >= s.frame.bottom - 1 && s.hud.top >= s.frame.bottom && s.controls.top >= s.frame.bottom, 'director / HUD still sit over artwork: ' + JSON.stringify({ frameBottom: s.frame.bottom, barTop: s.barTop, consoleTop: s.consoleTop, controls: s.controls, hud: s.hud }));
    const hudText = s.hud.text.replace(/\s+/g, ' ');
    assert(s.hud.vis === 'visible' && s.hud.w > 200 && s.hud.op > 0.8 && /TANYA DEGURECHAFF/.test(hudText) && /ORIGINAL AI ART/.test(hudText), 'out-of-frame operator HUD missing: ' + JSON.stringify(s.hud));
    assert(s.h1.includes('PASSLIFE') && s.h1.includes('02'), 'stage h1 wrong: ' + s.h1);
    assert(s.secs === 4 && s.secondary === '#modules' && s.reveal === 8, 'hero stats / secondary CTA / reveals wrong: ' + JSON.stringify({ secs: s.secs, secondary: s.secondary, reveal: s.reveal }));
    assert(!s.oldPostcard && !s.oldArt && !s.operator && !s.lightboxOpen && !s.imgs.some((x) => /tanya-|operator-full|expression-sheet/i.test(x)), 'legacy hero layers / official renders still present');
    return `framed ${s.frame.w}×${s.frame.h} (4:3, 0 overlays) · console at y=${s.consoleTop} · 3 tabs · 8 hero reveals`;
  });
  await check('FIELD FRAME scene director: click & keyboard switch all three acts; accent, frame caption and console follow', async () => {
    const read = () => browser.evaluate(`(() => { const s = document.querySelector('.od-stage'), a = document.querySelector('.od-plate.is-active img'); return { plate: s.dataset.plate, accent: getComputedStyle(s).getPropertyValue('--od-accent').trim(), cap: document.getElementById('odCapTitle').textContent.trim(), sub: document.getElementById('odCapSub').textContent.trim(), no: document.getElementById('odPlateNo').textContent.trim(), barTitle: document.getElementById('odBarTitle').textContent.trim(), barSub: document.getElementById('odBarSub').textContent.trim(), barNo: document.getElementById('odActNo').textContent.trim(), kanji: document.getElementById('odKanji').textContent.trim(), ghost: document.getElementById('odGhost').textContent.trim(), active: document.querySelector('.od-dir.is-active').dataset.plate, selected: Array.from(document.querySelectorAll('.od-dir')).filter((d) => d.getAttribute('aria-selected') === 'true').length, src: a ? a.getAttribute('src') : '', ok: !!(a && a.complete && a.naturalWidth > 1000) }; })()`);
    await browser.click('.od-dir[data-plate="maddog"]');
    await sleep(1100);
    let s = await read(), act = 'click';
    assert(s.plate === 'maddog' && s.active === 'maddog' && s.selected === 1 && s.accent === '#ff4d3a' && s.cap === '狂犬检录' && s.kanji === '狂犬' && s.ghost === 'MAD DOG' && s.no === '02 / 03' && s.barTitle === '狂犬检录' && s.barSub === 'MAD DOG PROTOCOL' && s.barNo === 'ACT 02 / 03' && /mad-dog-boot\.webp$/.test(s.src) && s.ok, 'MAD DOG act failed: ' + JSON.stringify(s));
    await browser.evaluate(`document.querySelector('.od-dir.is-active').focus()`);
    await browser.key('ArrowRight', 'ArrowRight', 39);
    await sleep(1100);
    s = await read(); act = 'keyboard';
    assert(s.plate === 'krieg' && s.active === 'krieg' && s.selected === 1 && s.accent === '#f3b935' && s.cap === '兵棋推演' && s.kanji === '兵棋' && s.ghost === 'KRIEGSSPIEL' && s.no === '03 / 03' && s.barTitle === '兵棋推演' && s.barNo === 'ACT 03 / 03' && /field-desk\.webp$/.test(s.src) && s.ok, 'KRIEGSSPIEL act via keyboard failed: ' + JSON.stringify(s));
    await browser.click('.od-dir[data-plate="keyvisual"]');
    await sleep(1100);
    s = await read();
    assert(s.plate === 'keyvisual' && s.active === 'keyvisual' && s.selected === 1 && s.accent === '#63e5ff' && s.cap === '决战前夜' && s.kanji === '决战' && s.barTitle === '决战前夜' && /keyvisual\.webp$/.test(s.src) && s.ok, 'return to KEY VISUAL failed: ' + JSON.stringify(s));
    return `click → maddog · ArrowRight → krieg · click → keyvisual (${act})`;
  });
  await check('v9 全幅查看: on-demand full artwork dialog follows the active act, fits the viewport and ESC restores the page', async () => {
    await browser.click('#odZoom');
    await sleep(420);
    let s = await browser.evaluate(`(() => { const d = document.getElementById('odLightbox'), im = document.getElementById('odLightImg'), r = d.getBoundingClientRect(); return { open: d.open, modal: d.matches(':modal'), lock: document.documentElement.classList.contains('lightbox-open'), title: document.getElementById('odLightTitle').textContent.trim(), src: im.getAttribute('src'), imgOk: im.complete && im.naturalWidth > 1000, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], iw: innerWidth, ih: innerHeight, backdrop: getComputedStyle(d, '::backdrop').backgroundColor }; })()`);
    assert(s.open && s.modal && s.lock && s.title === '决战前夜' && /assets\/img\/gen\/keyvisual\.webp$/.test(s.src) && s.imgOk, 'artwork viewer did not open: ' + JSON.stringify(s));
    assert(s.rect[0] >= 0 && s.rect[1] >= 0 && s.rect[0] + s.rect[2] <= s.iw + 1 && s.rect[1] + s.rect[3] <= s.ih + 1, 'artwork viewer overflows viewport: ' + JSON.stringify(s));
    await browser.key('Escape', 'Escape', 27);
    await sleep(320);
    s = await browser.evaluate(`(() => { const d = document.getElementById('odLightbox'); return { open: d.open, lock: document.documentElement.classList.contains('lightbox-open'), focus: document.activeElement && document.activeElement.id }; })()`);
    assert(!s.open && !s.lock, 'ESC did not close artwork viewer: ' + JSON.stringify(s));
    return 'dialog #odLightbox · 全幅原画 4:3 · ESC closes & restores scroll';
  });
  await check('stage layers: legacy hero art is gone, ember canvas is painted behind the copy, three plates live inside the 4:3 frame', async () => {
    const s = await browser.evaluate(`(() => {
      const c = document.getElementById('odEmbers'); let painted = false, cw = 0, ch = 0;
      if (c) { cw = c.width; ch = c.height; try { const d = c.getContext('2d').getImageData(0, 0, Math.min(cw, 500), Math.min(ch, 700)).data; for (let i = 3; i < d.length; i += 4) { if (d[i]) { painted = true; break; } } } catch (e) {} }
      const frame = document.getElementById('odFrame'), fr = frame.getBoundingClientRect();
      const plates = Array.from(document.querySelectorAll('.od-plate')).map((p) => { const r = p.getBoundingClientRect(); return { plate: p.dataset.plate, w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
      const hero = document.getElementById('home').getBoundingClientRect();
      return { oldHero: !!document.querySelector('.hero-art'), oldBg: !!document.querySelector('.hero-art, .hero-bgimg'), oldEmbers: !!document.querySelector('.hero-embers'), sparks: !!document.getElementById('sparkCanvas'), canvas: !!c, cw, ch, painted, plates, hero: [Math.round(hero.width), Math.round(hero.height)], frame: { left: fr.left, right: fr.right, top: fr.top, bottom: fr.bottom, w: Math.round(fr.width), h: Math.round(fr.height) } };
    })()`);
    assert(!s.oldHero && !s.oldBg && !s.oldEmbers && !s.sparks, 'legacy hero layers returned: ' + JSON.stringify(s));
    assert(s.canvas && s.cw > 300 && s.ch > 200 && s.painted && s.plates.length === 3 && s.plates.every((p) => p.w >= s.frame.w - 30 && p.h >= s.frame.h - 40 && p.left >= s.frame.left && p.right <= s.frame.right + 1 && p.top >= s.frame.top && p.bottom <= s.frame.bottom + 1), 'framed plates incomplete: ' + JSON.stringify(s));
    assert(s.plates.every((p) => p.w < s.hero[0] - 100), 'plates must not be full-bleed any more: ' + JSON.stringify(s.plates));
    return `canvas ${s.cw}×${s.ch} painted behind content · ${s.plates.length} plates in ${s.frame.w}×${s.frame.h} frame (not full-bleed)`;
  });
  await check('floating score dock appears after hero, pauses/resumes with persisted state', async () => {
    await browser.evaluate(`window.scrollTo({ top: document.getElementById('records').offsetTop + Math.round(innerHeight * .55), left: 0, behavior: 'instant' })`);
    await browser.waitFor(`(() => { const d = document.getElementById('bgmDock'); return document.body.classList.contains('hero-in-view') === false && parseFloat(getComputedStyle(d).opacity) > .5; })()`, 2500);
    await sleep(120);
    let s = await browser.evaluate(`(() => { const d = document.getElementById('bgmDock'), a = document.getElementById('requiemAudio'); return { hero: document.body.classList.contains('hero-in-view'), cls: d.classList.contains('is-playing'), vis: getComputedStyle(d).visibility, op: parseFloat(getComputedStyle(d).opacity) || 0, rect: (() => { const r = d.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })(), paused: a.paused, ct: a.currentTime }; })()`);
    assert(!s.hero && s.cls && s.op > 0.5 && s.rect[2] > 100 && s.rect[3] > 30, 'score dock not shown after hero: ' + JSON.stringify(s));
    await browser.click('#soundBtn');
    await sleep(820);
    s = await browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'), d = document.getElementById('bgmDock'); return { paused: a.paused, bgm: document.documentElement.dataset.bgm, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), saved: localStorage.getItem('feuerwerk-bgm'), dock: d.classList.contains('is-playing'), toast: document.getElementById('toast').textContent }; })()`);
    assert(s.paused && s.bgm === 'idle' && s.pressed === 'false' && s.saved === 'off' && !s.dock, 'pause did not persist: ' + JSON.stringify(s));
    await browser.click('#soundBtn');
    await sleep(1100);
    s = await browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); return { paused: a.paused, ct: a.currentTime, bgm: document.documentElement.dataset.bgm, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), saved: localStorage.getItem('feuerwerk-bgm'), label: (document.querySelector('#soundBtn .sound-label') || {}).textContent || '', meta: document.getElementById('bgmMeta').textContent }; })()`);
    assert(!s.paused && s.bgm === 'playing' && s.pressed === 'true' && s.saved === 'on' && /JUGGERNAUT/.test(s.meta) && /CC-BY 4\.0/.test(s.meta), 'resume failed: ' + JSON.stringify(s));
    return `dock ${Math.round(s.ct)}s in · paused saved off · resumed saved on`;
  });

  section('Desktop — records: click, arrows, drag, dossier, PRTS gate');
  await browser.evaluate(`document.getElementById('records').scrollIntoView({ block: 'start', behavior: 'instant' })`);
  await sleep(350);
  await check('click a side card (not a drag) switches the active record and dossier copy', async () => {
    const before = await browser.evaluate(`({ t: document.getElementById('recTitle').textContent.trim(), active: Number(document.querySelector('.dcard.is-active').dataset.i), n: document.querySelectorAll('.dcard').length })`);
    assert(before.n === 7 && before.active === 0 && before.t === '正则夜航工作台', 'initial deck state wrong: ' + JSON.stringify(before));
    await browser.click('#deckHotNext');
    // The deck transform transition is .65s. Wait for the active card to finish
    // travelling to centre before measuring its box for the follow-up click,
    // otherwise slower CI runners hit the still-moving card (or the old hot zone).
    await sleep(820);
    const after = await browser.evaluate(`({ t: document.getElementById('recTitle').textContent.trim(), active: Number(document.querySelector('.dcard.is-active').dataset.i), repo: document.getElementById('recRepo').textContent.trim(), tag: document.getElementById('recTag').textContent.trim() })`);
    assert(after.active === 1 && after.t === '掌心三维小精灵' && after.t !== before.t, 'side-card click did not switch record: ' + JSON.stringify({ before, after }));
    await browser.click('.dcard.is-active');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(350);
    const modal = await browser.evaluate(`({ open: document.getElementById('folio').classList.contains('is-open'), title: document.getElementById('folioTitle').textContent.trim(), bodyClass: document.body.classList.contains('folio-open') })`);
    assert(modal.open && /holomend|掌心三维小精灵/i.test(modal.title) && modal.bodyClass, 'clicking active card should open its dossier: ' + JSON.stringify(modal));
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(250);
    return `click side card → ${after.t} · click active card → ${modal.title}`;
  });
  await check('arrow buttons and drag both advance the deck', async () => {
    await browser.click('#recDots button[data-i="0"]');
    await sleep(350);
    await browser.click('#recNext');
    await sleep(350);
    let s = await browser.evaluate(`({ active: Number(document.querySelector('.dcard.is-active').dataset.i), t: document.getElementById('recTitle').textContent.trim() })`);
    assert(s.active === 1, 'NEXT arrow did not advance: ' + JSON.stringify(s));
    await browser.click('#recPrev');
    await sleep(350);
    s = await browser.evaluate(`({ active: Number(document.querySelector('.dcard.is-active').dataset.i) })`);
    assert(s.active === 0, 'PREV arrow did not go back: ' + JSON.stringify(s));
    await browser.drag('#deck', -180, 0);
    await sleep(420);
    const d = await browser.evaluate(`({ active: Number(document.querySelector('.dcard.is-active').dataset.i), t: document.getElementById('recTitle').textContent.trim() })`);
    assert(d.active !== 0, 'drag did not advance deck: ' + JSON.stringify(d));
    await browser.click('#recDots button[data-i="0"]');
    await sleep(300);
    return `NEXT → 1 · PREV → 0 · drag → ${d.active} (${d.t})`;
  });
  await check('dossier: full-screen modal traps focus, locks page, closes with Escape and restores focus', async () => {
    await browser.click('#recOpen');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(420);
    const a = await browser.evaluate(`(() => {
      const f = document.getElementById('folio'), d = document.getElementById('folioDialog'), c = document.getElementById('folioContent'), a = document.activeElement;
      return { open: f.classList.contains('is-open'), aria: f.getAttribute('aria-hidden'), role: d.getAttribute('role'), modal: d.getAttribute('aria-modal'), inert: document.getElementById('page').inert,
        locked: getComputedStyle(document.body).overflow, inside: d.contains(a), title: document.getElementById('folioTitle').textContent.trim(), links: d.querySelectorAll('a[href]').length, scrollable: c.scrollHeight > c.clientHeight };
    })()`);
    assert(a.open && a.aria === 'false' && a.role === 'dialog' && a.modal === 'true' && a.inert && a.inside, 'folio modal a11y state wrong: ' + JSON.stringify(a));
    assert(/正则夜航工作台/.test(a.title) && a.links >= 2, 'folio content wrong: ' + JSON.stringify(a));
    for (let i = 0; i < 5; i++) await browser.key('Tab', 'Tab', 9);
    const b = await browser.evaluate(`(() => { const d = document.getElementById('folioDialog'), a = document.activeElement; return { inside: d.contains(a), tag: a.tagName, text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 24) }; })()`);
    assert(b.inside, 'Tab escaped the modal: ' + JSON.stringify(b));
    if (shotsDir) { await browser.shot('modal.png'); }
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(420);
    const c = await browser.evaluate(`(() => { const f = document.getElementById('folio'); return { open: f.classList.contains('is-open'), aria: f.getAttribute('aria-hidden'), inert: document.getElementById('page').inert, focus: document.activeElement && document.activeElement.id, bodyClass: document.body.className }; })()`);
    assert(!c.open && c.aria === 'true' && !c.inert && c.focus === 'recOpen', 'folio did not restore after Esc: ' + JSON.stringify(c));
    return `focus trapped (${b.text}) · Esc → #${c.focus}`;
  });
  await check('PRTS external link gate animates over generated capital, cancels with Esc, and completes on its own', async () => {
    await browser.evaluate(`(() => { window.__opened = []; window.open = (url) => { window.__opened.push(url); return { opener: null }; }; return true; })()`);
    await browser.click('#recLink');
    await sleep(280);
    const a = await browser.evaluate(`(() => { const v = document.getElementById('linkVeil'); return { open: v.classList.contains('is-open'), aria: v.getAttribute('aria-hidden'), pct: parseInt(document.getElementById('lvPct').textContent, 10) || 0, title: document.getElementById('lvTitle').textContent, dest: document.getElementById('lvDest').textContent, host: document.getElementById('lvHost').textContent, log: document.getElementById('lvLog').textContent, inert: document.getElementById('page').inert, body: document.body.classList.contains('veil-open'), bg: getComputedStyle(v.querySelector('.lv-bg') || v).backgroundImage || '', focus: document.activeElement && document.activeElement.id, opened: window.__opened.length }; })()`);
    assert(a.open && a.aria === 'false' && a.title === 'DEPLOYING LINK' && a.dest === 'AUTOMOTH' && a.host === 'passlife02.github.io' && a.inert && a.body && a.opened === 0, 'link gate state wrong: ' + JSON.stringify(a));
    assert(a.pct > 0 && a.pct < 100, 'link gate should be mid-progress: ' + a.pct);
    await sleep(230);
    const b = await browser.evaluate(`({ pct: parseInt(document.getElementById('lvPct').textContent, 10) || 0, log: document.getElementById('lvLog').textContent })`);
    assert(b.pct > a.pct || b.pct === 100, `link progress did not advance: ${a.pct} → ${b.pct}`);
    await browser.key('Escape', 'Escape', 27);
    await sleep(620);
    const c = await browser.evaluate(`({ open: document.getElementById('linkVeil').classList.contains('is-open'), aria: document.getElementById('linkVeil').getAttribute('aria-hidden'), inert: document.getElementById('page').inert, focus: document.activeElement && document.activeElement.id, opened: window.__opened.length })`);
    assert(!c.open && c.aria === 'true' && !c.inert && c.focus === 'recLink' && c.opened === 0, 'Esc should cancel gate and restore focus: ' + JSON.stringify(c));
    await browser.click('#recLink');
    await sleep(440);
    if (shotsDir) await browser.shot('link-veil.png');
    await browser.waitFor('window.__opened && window.__opened.length === 1 && !document.getElementById("linkVeil").classList.contains("is-open")', 4000);
    const d = await browser.evaluate(`({ url: window.__opened[0], inert: document.getElementById('page').inert, body: document.body.classList.contains('veil-open'), aria: document.getElementById('linkVeil').getAttribute('aria-hidden') })`);
    assert(/^https:\/\/passlife02\.github\.io\/automoth\/$/.test(d.url) && !d.inert && !d.body && d.aria === 'true', 'link gate did not hand off cleanly: ' + JSON.stringify(d));
    return `${a.pct}% → ${b.pct}% ${b.log} · Esc restored #recLink · auto-opened ${d.url}`;
  });

  section('Desktop — neural map, interlude, modules, channels, copy');
  await check('neural network: 20-node canvas renders, next updates the dossier, previews open for live & archive repos', async () => {
    await browser.evaluate(`document.getElementById('neural').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(520);
    const a = await browser.evaluate(`(() => {
      const cv = document.getElementById('neuralCanvas'), r = cv.getBoundingClientRect(), g = cv.getContext('2d'), d = g.getImageData(Math.floor(r.width * .5 - 180), Math.floor(r.height * .5 - 140), 360, 280).data;
      let opaque = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) opaque++;
      return { active: window.__arkNeural.active, count: document.getElementById('npPos').textContent.split('/')[1].trim(), no: document.getElementById('npNo').textContent.trim(), title: document.getElementById('npTitle').textContent.trim(), cn: document.getElementById('npCn').textContent.trim(), pos: document.getElementById('npPos').textContent.trim(), opaque, w: Math.round(r.width), h: Math.round(r.height), bg: document.getElementById('npRepo').getAttribute('href') };
    })()`);
    assert(a.active === 0 && a.count === '20' && a.no === 'W.01' && a.title === 'automoth' && a.cn === '正则夜航工作台' && a.pos === '01 / 20' && a.opaque > 150, 'initial neural state wrong: ' + JSON.stringify(a));
    await browser.click('#npNext');
    await sleep(360);
    const b = await browser.evaluate(`({ no: document.getElementById('npNo').textContent.trim(), title: document.getElementById('npTitle').textContent.trim(), cn: document.getElementById('npCn').textContent.trim(), pos: document.getElementById('npPos').textContent.trim(), repo: document.getElementById('npRepo').getAttribute('href') })`);
    assert(b.no === 'W.02' && b.title === 'holomend' && b.pos === '02 / 20' && /\/holomend$/.test(b.repo), 'neural next did not sync: ' + JSON.stringify(b));
    await browser.click('#npOpen');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(380);
    const m1 = await browser.evaluate(`({ title: document.getElementById('folioTitle').textContent.trim(), links: Array.from(document.querySelectorAll('#folioDialog a[href]')).map((a) => a.getAttribute('href')) })`);
    assert(/掌心三维小精灵/.test(m1.title) && m1.links.length >= 1 && m1.links.some((h) => /github\.com\/passlife02\/holomend$/.test(h)), 'neural live preview wrong: ' + JSON.stringify(m1));
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(350);
    await browser.evaluate(`window.__arkNeural.select(12)`);
    await sleep(380);
    const c = await browser.evaluate(`({ no: document.getElementById('npNo').textContent.trim(), title: document.getElementById('npTitle').textContent.trim(), cn: document.getElementById('npCn').textContent.trim(), pos: document.getElementById('npPos').textContent.trim(), repo: document.getElementById('npRepo').getAttribute('href') })`);
    assert(c.title === 'clipchef' && c.repo === 'https://github.com/passlife02/clipchef' && c.pos === '13 / 20', 'archive node preview wrong: ' + JSON.stringify(c));
    await browser.click('#npOpen');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(380);
    const m2 = await browser.evaluate(`({ title: document.getElementById('folioTitle').textContent.trim(), text: document.getElementById('folioContent').innerText, links: Array.from(document.querySelectorAll('#folioDialog a[href]')).map((a) => a.getAttribute('href')) })`);
    assert(/剪个小厨/.test(m2.title) && /clipchef/.test(m2.text) && m2.links.some((h) => /github\.com\/passlife02\/clipchef$/.test(h)), 'archive dossier wrong: ' + JSON.stringify(m2).slice(0, 240));
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(300);
    await browser.evaluate(`window.__arkNeural.select(0)`);
    await sleep(220);
    return `20 nodes / ${a.opaque} ink px · 01→02 · archive clipchef opens dossier`;
  });
  await check('Kriegsspiel interlude uses the generated field-desk still-life and links back to neural', async () => {
    const s = await browser.evaluate(`(() => { const bg = document.querySelector('.inter-bg'); return { src: bg.getAttribute('src') || '', ok: bg.complete && bg.naturalWidth > 800, vis: getComputedStyle(bg).display, title: document.querySelector('.inter-script')?.textContent || '', quote: document.querySelector('.inter-quote')?.innerText || '', link: document.querySelector('.inter-copy a')?.getAttribute('href') || '', imgCount: document.querySelectorAll('.inter-bg').length }; })()`);
    assert(/assets\/img\/gen\/field-desk\.webp$/.test(s.src) && s.ok && s.vis !== 'none' && s.title.includes('Kriegsspiel') && s.link === '#neural', 'interlude wrong: ' + JSON.stringify(s));
    assert(/地图上的每一个坐标/.test(s.quote), 'interlude quote missing');
    return 'field-desk.webp loaded · back to #neural';
  });
  await check('modules + channels: 5 rows, 13 ledger links, 6 channels (06 linked, Bilibili bound), copy feedback', async () => {
    const s = await browser.evaluate(`(() => {
      const rows = Array.from(document.querySelectorAll('#modList .mod-row')), counts = rows.map((r) => (r.querySelector('.mod-n') || r).textContent.trim());
      const ch = Array.from(document.querySelectorAll('#channelGrid .channel')), linked = ch.filter((c) => c.tagName === 'A' && c.classList.contains('linked') || c.tagName === 'A'), pending = ch.filter((c) => c.classList.contains('is-pending'));
      const items = ch.map((c) => ({ id: (c.querySelector('.ch-code') || {}).textContent || '', tag: c.tagName, href: c.getAttribute('href') || '', text: c.innerText.replace(/\\s+/g, ' ').trim(), pending: c.classList.contains('is-pending') }));
      const note = document.querySelector('.channel-note'), ncs = getComputedStyle(note), nr = note.getBoundingClientRect();
      return { rows: rows.length, counts, ledger: document.querySelectorAll('#ledgerList .ledger-row').length, channels: ch.length, linked: linked.length, pending: pending.length, site: !!document.querySelector('#channelGrid .is-site'), countLabel: document.getElementById('channelCount').textContent.trim(), noteDisplay: ncs.display, noteH: Math.round(nr.height), noteText: note.innerText.slice(0, 34), items };
    })()`);
    assert(s.rows === 5 && s.ledger === 13, `modules/ledger counts wrong: ${JSON.stringify(s)}`);
    assert(s.channels === 6 && s.linked === 6 && s.pending === 0 && s.site && /06 \/ 06 LINKED/.test(s.countLabel), 'channels wrong: ' + JSON.stringify(s));
    assert(s.noteDisplay === 'block' && s.noteH > 20 && s.noteText.includes('NOTE'), 'channel note is not a normal flowing block: ' + JSON.stringify(s));
    const ch = Object.fromEntries(s.items.map((c) => [c.id, c]));
    assert(ch.WX && ch.WX.tag === 'A' && /assets\/img\/wechat-qr\.png$/.test(ch.WX.href || '') && /YF13282189190/.test(ch.WX.text) && !ch.WX.pending, 'WeChat binding wrong: ' + JSON.stringify(ch.WX));
    assert(ch.QQ && ch.QQ.tag === 'A' && /^https:\/\/wpa\.qq\.com\//.test(ch.QQ.href || '') && /3621375063/.test(ch.QQ.text), 'QQ binding wrong: ' + JSON.stringify(ch.QQ));
    assert(ch.DY && ch.DY.tag === 'A' && /douyin\.com\/search\/37465852161/.test(ch.DY.href || '') && /37465852161/.test(ch.DY.text), 'Douyin binding wrong: ' + JSON.stringify(ch.DY));
    assert(ch.BL && !ch.BL.pending && ch.BL.tag === 'A' && /89577142191_bili/.test(ch.BL.text) && /411035677/.test(ch.BL.text) && ch.BL.href === 'https://space.bilibili.com/411035677', 'Bilibili should be bound to the real UID 411035677: ' + JSON.stringify(ch.BL));
    await browser.click('#copyBtn');
    await sleep(450);
    const c = await browser.evaluate(`({ toast: document.getElementById('toast').textContent, shown: document.getElementById('toast').classList.contains('is-show'), label: document.querySelector('#copyBtn span').textContent, clip: '' })`);
    assert(c.shown && /passlife02/.test(c.toast) && /已复制|失败/.test(c.toast), 'copy feedback missing: ' + JSON.stringify(c));
    return `5 modules · 13 ledger · 6 channels (06 linked / 00 pending) · ${c.label} · ${c.toast}`;
  });

  section('Mobile — MAD DOG boot, layout, menu, deck & channels (390 × 844)');
  await browser.metrics(390, 844, true);
  await browser.navigate(base + '?verify=mobileboot');
  await browser.ready();
  await check('mobile boot: MAD DOG art fills 390×844, 狂犬 title/tape/skip fit, auto-completes cleanly', async () => {
    const a = await browser.evaluate(`(() => {
      const b = document.getElementById('boot'), t = document.querySelector('.md-title').getBoundingClientRect(), skip = document.getElementById('bootEnter').getBoundingClientRect(), warn = document.querySelector('.md-warning').getBoundingClientRect(), hd = document.querySelector('.md-top').getBoundingClientRect(), key = document.querySelector('.md-key');
      return { vis: getComputedStyle(b).visibility, cls: b.className, pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, title: (document.querySelector('.md-title')?.innerText || '').replace(/\\s+/g, ''), art: (key?.getAttribute('src') || '') + '|' + (key?.naturalWidth || 0), tw: Math.round(t.width), th: Math.round(t.height), skipR: Math.round(skip.right), skipB: Math.round(skip.bottom), warnR: Math.round(warn.right), hdH: Math.round(hd.height), sw: document.documentElement.scrollWidth, iw: innerWidth };
    })()`);
    assert(a.vis === 'visible' && /mad-dog-boot\.webp\|[1-9]\d+/.test(a.art) && /狂犬/.test(a.title), 'mobile MAD DOG boot missing: ' + JSON.stringify(a));
    assert(a.skipR <= a.iw && a.skipB <= 844 && a.warnR <= a.iw && a.tw > 150 && a.th > 100 && a.sw <= a.iw, 'mobile boot overflows: ' + JSON.stringify(a));
    if (shotsDir) await browser.shot('mobile-boot.png');
    await browser.waitFor('(() => { const b = document.getElementById("boot"); return b.hidden || getComputedStyle(b).visibility === "hidden" || getComputedStyle(b).display === "none"; })()', 8000);
    await sleep(350);
    const b = await browser.evaluate(`({ vis: getComputedStyle(document.getElementById('boot')).visibility, disp: getComputedStyle(document.getElementById('boot')).display, sw: document.documentElement.scrollWidth, iw: innerWidth, ready: document.documentElement.dataset.ark })`);
    assert((b.vis === 'hidden' || b.disp === 'none') && b.sw <= b.iw && b.ready === 'ready', 'mobile boot did not clear cleanly: ' + JSON.stringify(b));
    return `${a.pct}% visible → auto clear · no overflow`;
  });
  await check('mobile page: 30 reveals, no horizontal overflow, all blocks fit and generated hero art loads', async () => {
    const s = await browser.scrollThrough();
    assert(s.revealed === s.total && s.total >= 30 && s.sw <= s.iw, 'mobile reveal/overflow wrong: ' + JSON.stringify(s));
    const b = await browser.evaluate(`(() => {
      const sel = ['#home', '#records', '#deck', '#neural', '.neural-stage', '#notes', '#modules', '#contact', '.site-foot'];
      const out = sel.map((x) => { const e = document.querySelector(x), r = e ? e.getBoundingClientRect() : null; return { x, l: r ? Math.round(r.left) : null, r: r ? Math.round(r.right) : null, w: r ? Math.round(r.width) : null, sw: e ? e.scrollWidth : 0, cw: e ? e.clientWidth : 0 }; });
      const art = document.querySelector('.od-plate.is-active img');
      return { out, iw: innerWidth, art: { ok: art.complete, w: art.naturalWidth }, operator: !!document.getElementById('operator'), plate: document.querySelector('.od-stage').dataset.plate, dirs: document.querySelectorAll('.od-dir').length, hud: getComputedStyle(document.querySelector('.od-hud')).display };
    })()`);
    for (const r of b.out) assert(r.w > 0 && r.l >= -1 && r.r <= b.iw + 1, `mobile block overflows: ${JSON.stringify(r)}`);
    assert(b.art.ok && b.art.w > 1000 && !b.operator && b.plate === 'keyvisual' && b.dirs === 3, 'mobile stage state wrong: ' + JSON.stringify(b));
    return `${s.total} reveals · 9 blocks within ${b.iw}px · hero ${b.art.w}px`;
  });
  await check('mobile menu opens as styled overlay, focuses first link, closes with Esc and restores focus', async () => {
    await browser.evaluate(`window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`);
    await sleep(200);
    await browser.click('#menuBtn');
    await sleep(280);
    let s = await browser.evaluate(`(() => { const m = document.getElementById('mobileMenu'), a = document.activeElement; return { open: m.classList.contains('is-open'), aria: m.getAttribute('aria-hidden'), vis: getComputedStyle(m).visibility, focus: a ? (a.getAttribute('href') || a.id || a.tagName) : '', inert: m.inert, body: document.body.classList.contains('menu-open'), items: m.querySelectorAll('a[href]').length, expand: document.getElementById('menuBtn').getAttribute('aria-expanded') }; })()`);
    assert(s.open && s.aria === 'false' && s.vis === 'visible' && s.focus === '#home' && !s.inert && s.expand === 'true' && s.items === 5, 'mobile menu did not open properly: ' + JSON.stringify(s));
    if (shotsDir) await browser.shot('mobile-menu.png');
    await browser.key('Escape', 'Escape', 27);
    await sleep(320);
    s = await browser.evaluate(`(() => { const m = document.getElementById('mobileMenu'); return { open: m.classList.contains('is-open'), aria: m.getAttribute('aria-hidden'), inert: m.inert, focus: document.activeElement && document.activeElement.id, body: document.body.classList.contains('menu-open'), expand: document.getElementById('menuBtn').getAttribute('aria-expanded') }; })()`);
    assert(!s.open && s.aria === 'true' && s.inert && s.focus === 'menuBtn' && !s.body && s.expand === 'false', 'mobile menu did not close/restore: ' + JSON.stringify(s));
    return '5 overlay links · focuses #home · Esc → #menuBtn';
  });
  await check('mobile records: side-card click switches, active card opens scrollable dossier, Esc closes', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(320);
    await browser.click('#deckHotNext');
    await sleep(420);
    let s = await browser.evaluate(`({ active: Number(document.querySelector('.dcard.is-active').dataset.i), t: document.getElementById('recTitle').textContent.trim(), sw: document.documentElement.scrollWidth, iw: innerWidth })`);
    assert(s.active === 1 && /掌心三维小精灵/.test(s.t) && s.sw <= s.iw, 'mobile card click failed: ' + JSON.stringify(s));
    await browser.evaluate(`document.getElementById('recDots').querySelector('button[data-i="0"]').click()`);
    // The active card slides back into place over ~550ms after a dot jump.
    // Clicking it while it is still moving can split pointerdown/pointerup
    // across two targets, so let the deck settle like a person would.
    await sleep(760);
    await browser.click('.dcard.is-active');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(450);
    const m = await browser.evaluate(`(() => { const f = document.getElementById('folio'), d = document.getElementById('folioDialog'), c = document.getElementById('folioContent'), r = d.getBoundingClientRect(); return { open: f.classList.contains('is-open'), title: document.getElementById('folioTitle').textContent.trim(), r: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], iw: innerWidth, ih: innerHeight, sc: c.scrollHeight, cc: c.clientHeight, overflowY: getComputedStyle(c).overflowY, inert: document.getElementById('page').inert }; })()`);
    assert(m.open && /正则夜航工作台/.test(m.title) && m.r[0] >= -1 && m.r[2] <= m.iw + 1 && m.sc > m.cc && /auto|scroll/.test(m.overflowY) && m.inert, 'mobile folio wrong: ' + JSON.stringify(m));
    if (shotsDir) await browser.shot('mobile-modal.png');
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(300);
    await browser.evaluate(`window.__arkNeural.select(0)`);
    await browser.evaluate(`window.__arkDeck.select(0)`);
    await sleep(220);
    return `click card → ${s.t} · dossier ${m.cc}px viewport / ${m.sc}px content`;
  });
  await check('mobile neural + channels: canvas fits, 20 nodes, 6 cards with site full-width, note flows in block, copy gives feedback', async () => {
    const n = await browser.evaluate(`(() => { const c = document.getElementById('neuralCanvas'), r = c.getBoundingClientRect(), v = document.getElementById('npPrev'), w = document.getElementById('npNext'); return { cw: Math.round(r.width), cwRight: Math.round(r.right), prevL: Math.round(v.getBoundingClientRect().left), nextR: Math.round(w.getBoundingClientRect().right), iw: innerWidth, pos: document.getElementById('npPos').textContent.trim(), count: document.getElementById('npPos').textContent.split('/')[1].trim() }; })()`);
    assert(n.count === '20' && n.cwRight <= n.iw + 1 && n.prevL >= 0 && n.nextR <= n.iw + 1, 'mobile neural overflow: ' + JSON.stringify(n));
    const s = await browser.evaluate(`(() => { const ch = Array.from(document.querySelectorAll('#channelGrid .channel')), site = document.querySelector('#channelGrid .is-site').getBoundingClientRect(), note = document.querySelector('.channel-note'), nr = note.getBoundingClientRect(), cs = getComputedStyle(note); return { channels: ch.length, linked: ch.filter((c) => c.tagName === 'A').length, pending: ch.filter((c) => c.classList.contains('is-pending')).length, siteW: Math.round(site.width), gridW: Math.round(document.getElementById('channelGrid').getBoundingClientRect().width), noteDisplay: cs.display, noteH: Math.round(nr.height), noteR: Math.round(nr.right), sw: document.documentElement.scrollWidth, iw: innerWidth }; })()`);
    assert(s.channels === 6 && s.linked === 6 && s.pending === 0 && s.siteW > s.gridW * .86 && s.noteDisplay === 'block' && s.noteR <= s.iw + 1 && s.sw <= s.iw, 'mobile channels wrong: ' + JSON.stringify(s));
    await browser.click('#copyBtn');
    await sleep(450);
    const c = await browser.evaluate(`({ shown: document.getElementById('toast').classList.contains('is-show'), toast: document.getElementById('toast').textContent, label: document.querySelector('#copyBtn span').textContent })`);
    assert(c.shown && /passlife02/.test(c.toast), 'mobile copy feedback missing: ' + JSON.stringify(c));
    return `neural ${n.cw}px / 20 nodes · channels ${s.channels} (site ${s.siteW}/${s.gridW}px) · ${c.label}`;
  });

  section('Responsive sweep & reduced motion');
  for (const [w, h] of [[320, 700], [360, 780], [768, 1024], [1024, 768], [1920, 1080]]) {
    await check(`${w} × ${h}: no horizontal overflow, all v7 blocks and generated hero art fit`, async () => {
      await browser.metrics(w, h, w < 700);
      await browser.goto(base + `?skipboot=1&verify=${w}`, { waitBoot: false });
      await browser.waitFor(`(() => { const a = document.querySelector('.od-plate.is-active img'); return !!a && a.complete && a.naturalWidth > 1000; })()`, 5000);
      await sleep(260);
      const s = await browser.forceReveal();
      const r = await browser.evaluate(`(() => {
        const sel = ['#home', '#records', '#deck', '#neural', '.neural-stage', '#notes', '#modules', '#contact', '.site-foot'];
        const boxes = sel.map((x) => { const e = document.querySelector(x), q = e ? e.getBoundingClientRect() : null; return { x, l: q ? q.left : -99, r: q ? q.right : 99999, w: q ? q.width : 0 }; });
        const art = document.querySelector('.od-plate.is-active img');
        return { iw: innerWidth, sw: document.documentElement.scrollWidth, boxes, art: { ok: art.complete, w: art.naturalWidth }, operator: !!document.getElementById('operator'), ch: document.querySelectorAll('#channelGrid .channel').length, wraps: document.documentElement.scrollWidth <= innerWidth + 1 };
      })()`);
      assert(r.art.ok && r.art.w > 1000 && !r.operator && r.ch === 6 && r.wraps, `${w}: art/channels/overflow issue: ${JSON.stringify({ art: r.art, op: r.operator, ch: r.ch, sw: r.sw, iw: r.iw })}`);
      for (const b of r.boxes) assert(b.w > 0 && b.l >= -1 && b.r <= r.iw + 1, `${w} × ${h}: ${b.x} out of viewport: ${JSON.stringify(b)}`);
      return `doc ${r.iw}px wide · 9 blocks fit · hero ${r.art.w}px`;
    });
  }
  await check('prefers-reduced-motion: skips boot immediately, reveals all, disables motion, still interactive', async () => {
    await browser.metrics(1440, 1000, false);
    await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await browser.navigate(base + '?verify=reduced');
    await browser.ready();
    await sleep(250);
    const s = await browser.evaluate(`(() => { const b = document.getElementById('boot'), cs = getComputedStyle(b); const t = parseFloat(getComputedStyle(document.querySelector('.btn-gold')).transitionDuration) || 0; return { bootGone: b.hidden || cs.visibility === 'hidden' || cs.display === 'none', revealed: document.querySelectorAll('[data-reveal].is-in').length, total: document.querySelectorAll('[data-reveal]').length, dur: t, deck: document.querySelectorAll('.dcard').length, active: Number(document.querySelector('.dcard.is-active').dataset.i), art: getComputedStyle(document.querySelector('.md-art')).animationDuration }; })()`);
    assert(s.bootGone && s.total >= 30 && s.revealed === s.total && s.dur < 0.01 && s.deck === 7, 'reduced-motion initial state wrong: ' + JSON.stringify(s));
    await browser.evaluate(`window.scrollTo({ top: document.getElementById('records').offsetTop + 200, behavior: 'instant' })`);
    await sleep(200);
    await browser.click('#deckHotNext');
    await sleep(320);
    const b = await browser.evaluate(`({ active: Number(document.querySelector('.dcard.is-active').dataset.i), t: document.getElementById('recTitle').textContent.trim() })`);
    assert(b.active === 1 && /掌心三维小精灵/.test(b.t), 'reduced-motion interaction broken: ' + JSON.stringify(b));
    await browser.send('Emulation.setEmulatedMedia', { features: [] });
    return `boot skipped · ${s.revealed}/${s.total} revealed · transition ${s.dur}s · card click works`;
  });

  section('Runtime audit');
  await check('final console + network audit is clean (0 uncaught errors)', async () => {
    assert(browser.errors.length === 0, browser.errors.slice(0, 5).join(' | '));
    return '0 console errors / failed requests';
  });

  if (shotsDir) {
    await browser.metrics(1440, 1000, false);
    await browser.goto(base + '?skipboot=1&verify=shots', { waitBoot: false });
    await browser.forceReveal();
    await browser.evaluate(`(() => { const st = document.createElement('style'); st.textContent = '#toast,#bgmDock{display:none!important}'; document.head.appendChild(st); return true; })()`);
    await browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); if (a) { try { a.pause(); } catch (e) {} } const d = document.getElementById('bgmDock'); if (d) d.style.display = 'none'; const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return true; })()`);
    await sleep(420);
    await browser.shot('desktop-full.png', true);
    await browser.shot('hero.png');
    const full = fs.readFileSync(path.join(shotsDir, 'hero.png'));
    assert(full.length > 20000, 'hero shot unexpectedly tiny');
    for (const act of ['maddog', 'krieg']) {
      await browser.click(`.od-dir[data-plate="${act}"]`);
      await sleep(1150);
      await browser.shot(`stage-${act}.png`);
    }
    await browser.click('#odZoom');
    await sleep(450);
    await browser.shot('lightbox.png');
    await browser.click('#odLbClose');
    await sleep(250);
    await browser.click('.od-dir[data-plate="keyvisual"]');
    await sleep(950);

    await browser.metrics(390, 844, true);
    await browser.goto(base + '?skipboot=1&verify=shots-mobile', { waitBoot: false });
    await browser.forceReveal();
    await browser.evaluate(`(() => { const st = document.createElement('style'); st.textContent = '#toast,#bgmDock{display:none!important}'; document.head.appendChild(st); return true; })()`);
    await browser.evaluate(`(() => { const d = document.getElementById('bgmDock'); if (d) d.style.display = 'none'; const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return true; })()`);
    await sleep(420);
    await browser.shot('mobile-hero.png');
    await browser.shot('mobile-full.png', true);
    await browser.evaluate(`window.scrollTo({ top: 0, left: 0, behavior: 'instant' })`);
    await sleep(200);
    await browser.click('#menuBtn');
    await sleep(360);
    await browser.shot('mobile-menu.png');
    await browser.key('Escape', 'Escape', 27);
    await sleep(420);
  }
} catch (err) {
  console.error('\nFATAL: ' + (err && err.stack || err));
  results.push({ ok: false, section: sectionName, name: 'fatal', error: String(err) });
} finally {
  try { if (chrome) chrome.kill(); } catch {}
  try { server.close(); } catch {}
  try { if (profileDir) fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
}

const passed = results.filter((r) => r.ok).length;
const failed = results.length - passed;
console.log('\n' + '='.repeat(66));
console.log(`${passed} / ${results.length} checks passed${failed ? ' — ' + failed + ' FAILED' : ' — ALL GREEN'}`);
if (failed) { for (const r of results.filter((x) => !x.ok)) console.log('  ✗ [' + r.section + '] ' + r.name + ': ' + r.error); process.exitCode = 1; }
