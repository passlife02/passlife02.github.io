#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — FEUERWERK (v6).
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
    if (key === 'help') { console.log('usage: node scripts/verify.mjs [--shots <output-directory>]'); process.exit(0); }
    arg[key] = argv[++i];
  }
}
const shotsDir = arg.shots ? path.resolve(process.cwd(), arg.shots) : null;
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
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
    const p = await this.evaluate(locate);
    if (!p) throw new Error('click target missing: ' + selector);
    if (p.w < 2 || p.h < 2) throw new Error('click target has zero size: ' + selector);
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
  await check('entry document + all v6 local assets respond 200', async () => {
    const needed = [
      'index.html', 'assets/css/ark.css', 'assets/css/requiem.css', 'assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'assets/js/requiem.js',
      'assets/fonts/fonts.css', 'assets/fonts/barlow-condensed-500.woff2', 'assets/fonts/barlow-condensed-600.woff2',
      'assets/fonts/barlow-condensed-700.woff2', 'assets/fonts/barlow-condensed-800.woff2', 'assets/fonts/saira-var.woff2',
      'assets/fonts/jetbrains-mono-400.woff2', 'assets/fonts/jetbrains-mono-500.woff2', 'assets/fonts/jetbrains-mono-700.woff2',
      'assets/fonts/noto-sans-sc-900.woff2', 'assets/fonts/OFL.txt', 'assets/fonts/Saira-OFL.txt', 'assets/fonts/OFL-barlow-condensed.txt',
      'assets/img/gen/keyvisual.webp', 'assets/img/gen/operator-full.webp', 'assets/img/gen/expression-sheet.webp',
      'assets/img/gen/imperial-capital.webp', 'assets/img/gen/field-desk.webp',
      'assets/img/avatar.png', 'assets/img/favicon.svg', 'assets/img/og-cover.png',
      'assets/audio/feuerwerk-requiem.ogg', 'assets/audio/feuerwerk-requiem.mp3',
      'scripts/subset-fonts.mjs', 'scripts/noto-sans-sc-900.chars.txt',
    ];
    for (const rel of needed) {
      const r = await fetch(new URL(rel, base));
      assert(r.status === 200, `${rel} returned ${r.status}`);
    }
    return `${needed.length} files`;
  });
  await check('v6 entry is FEUERWERK and no legacy framework files remain', async () => {
    const html = read('index.html');
    assert(html.includes('assets/css/ark.css') && html.includes('assets/css/requiem.css'), 'v6 css missing from index');
    assert(html.includes('assets/js/ark.js') && html.includes('assets/js/requiem.js'), 'v6 js missing from index');
    assert(/<title>[^<]*FEUERWERK[^<]*原创干员终端/.test(html), 'v6 title missing');
    assert(/<html lang="zh-CN"/.test(html) && /<h1[\s>]/.test(html), 'missing zh-CN / h1');
    for (const old of ['assets/css/style.css', 'assets/css/overdrive.css', 'assets/css/field.css', 'assets/css/ashfront.css', 'assets/js/app.js', 'assets/js/atlas.js', 'assets/js/ashfront.js', 'assets/js/warroom.js']) {
      assert(!html.includes(old), `stale dependency still linked: ${old}`);
      assert(!fs.existsSync(path.join(ROOT, old)), `legacy stylesheet/script still in tree: ${old}`);
    }
    for (const old of ['assets/img/citadel.svg', 'assets/img/field-station.svg', 'assets/img/topo-light.svg']) assert(!fs.existsSync(path.join(ROOT, old)), `legacy illustration still in tree: ${old}`);
    assert(html.includes('TANYA') && html.includes('DEGURECHAFF') && html.includes('PASSLIFE'), 'operator copy missing');
    return 'ark + requiem only';
  });
  await check('v6 visuals are original AI assets; no official Tanya renders remain in tree', async () => {
    for (const rel of ['assets/img/gen/keyvisual.webp', 'assets/img/gen/operator-full.webp', 'assets/img/gen/expression-sheet.webp', 'assets/img/gen/imperial-capital.webp', 'assets/img/gen/field-desk.webp']) {
      assert(fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).size > 20000, `generated art missing/tiny: ${rel}`);
    }
    for (const gone of ['tanya-main.webp', 'tanya-main-orig.png', 'tanya-full.png', 'tanya-face-calm.png', 'tanya-face-side.png', 'tanya-face-shock.png', 'tanya-face-grin.png', 'tanya-faces.png']) {
      assert(!fs.existsSync(path.join(ROOT, 'assets/img', gone)), `official-render derivative still present: ${gone}`);
    }
    const html = read('index.html');
    assert(!/assets\/img\/tanya-/i.test(html), 'official Tanya render still referenced in index');
    assert(html.includes('ORIGINAL FAN KEY VISUAL') && html.includes('原创 AI 生成同人视觉'), 'original-art disclosure missing');
    return '5 generated art files, 0 official renders';
  });
  await check('all local href/src targets referenced by index exist', async () => {
    const html = read('index.html');
    const refs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1]);
    const local = [...new Set(refs.filter((u) => !/^(https?:|mailto:|tel:|data:)/i.test(u)))];
    for (const rel of local) assert(fs.existsSync(path.join(ROOT, rel.split('?')[0])), `missing referenced file: ${rel}`);
    return `${local.length} local targets`;
  });
  await check('font stack: 9 active faces, Barlow + Saira + Noto subset, licenses kept', async () => {
    const css = read('assets/fonts/fonts.css');
    const faces = (css.match(/@font-face/g) || []).length;
    assert(faces === 9, `expected 9 active faces, found ${faces}`);
    for (const name of ['Barlow Condensed', 'Saira', 'JetBrains Mono', 'Noto Sans SC']) assert(css.includes(name), `font family missing: ${name}`);
    for (const gone of ['Noto Serif SC', 'UnifrakturCook', 'Stardos Stencil', 'Cormorant', 'Special Elite', 'Bebas Neue', 'Anton']) assert(!css.includes(gone), `obsolete font in css: ${gone}`);
    const bytes = fs.statSync(path.join(ROOT, 'assets/fonts/noto-sans-sc-900.woff2')).size;
    assert(bytes > 120000, `CJK subset too small (${bytes} bytes)`);
    for (const gone of ['noto-serif-sc-900-0.woff2', 'cormorant-600-italic.woff2', 'unifraktur-400-normal.woff2', 'specialelite-400-normal.woff2', 'bebas-neue-400.woff2', 'anton-400.woff2']) assert(!fs.existsSync(path.join(ROOT, 'assets/fonts', gone)), `stale font file still present: ${gone}`);
    return `${faces} faces, CJK subset ${bytes} bytes`;
  });
  await check('JavaScript parses and source has no placeholder markers', async () => {
    for (const rel of ['assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'assets/js/requiem.js', 'scripts/verify.mjs', 'scripts/subset-fonts.mjs']) {
      const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
      assert(r.status === 0, `${rel}: ${(r.stderr || '').split('\n')[0]}`);
    }
    for (const rel of ['index.html', 'assets/css/ark.css', 'assets/css/requiem.css', 'assets/js/ark.js', 'assets/js/requiem.js']) {
      const src = read(rel);
      assert(!/\b(TODO|FIXME|Lorem ipsum)\b/i.test(src), `placeholder text in ${rel}`);
    }
    return 'node --check ×6';
  });
  await check('fan-made attribution is explicit: Arknights inspiration + original AI visuals + original score + Tanya credit', async () => {
    const html = read('index.html');
    for (const phrase of ['FAN-MADE // 原创同人视觉实验', '设计语法受《明日方舟》及同人实验网站启发', '© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会', '均为原创 AI 生成同人视觉，未复用官方立绘', '背景音乐为本站原创合成，未使用动画或游戏音频', '仅作个人非商业展示']) {
      assert(html.includes(phrase), `attribution missing: ${phrase}`);
    }
    return 'unofficial fan work; generated art and original score disclosed';
  });

  const chromePath = findChrome();
  const debugPort = await freePort();
  profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife02-v5-'));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--mute-audio', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profileDir}`, 'about:blank',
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

  section('Desktop — boot gate, original key art, soundtrack & hero (1440 × 1000)');
  await browser.metrics(1440, 1000, false);
  await browser.navigate(base + '?verify=boot');
  await browser.ready();

  await check('full-screen original FEUERWERK boot gate appears before the terminal', async () => {
    const s = await browser.evaluate(`(() => {
      const b = document.getElementById('boot'), k = b.querySelector('.boot-key'), name = b.querySelector('.boot-name'), rar = b.querySelector('.boot-rarity');
      return { hidden: b.hidden, vis: getComputedStyle(b).visibility, booting: document.body.classList.contains('is-booting'), inert: document.getElementById('page').inert,
        pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, status: document.getElementById('bootStatus').textContent, img: k ? k.naturalWidth : 0, src: k ? k.getAttribute('src') : '',
        title: name ? name.textContent.replace(/\s+/g, ' ').trim() : '', stars: rar ? rar.textContent.includes('★★★★★★') : false, skip: !!document.getElementById('bootEnter') };
    })()`);
    assert(!s.hidden && s.vis === 'visible' && s.booting && s.inert, 'boot gate not active: ' + JSON.stringify(s));
    assert(s.img === 1536 && /gen\/keyvisual\.webp$/.test(s.src), 'generated key visual did not load in boot');
assert(s.title.replace(/\s+/g, '') === 'TANYADEGURECHAFF' && s.stars && s.skip, 'boot identity / stars / skip missing');
    await sleep(70);
    if (shotsDir) await browser.shot('boot.png');
    return `original key visual ${s.img}px, boot ${s.pct}%`;
  });
  await check('boot loading percentage advances while the terminal is initialized', async () => {
    const readState = () => browser.evaluate(`(() => ({ pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, step: document.getElementById('bootStep').textContent, bar: document.getElementById('bootBar').style.width }))()`);
    const a = await readState();
    await sleep(460);
    const b = await readState();
    assert(b.pct > a.pct && b.pct <= 100, `boot progress did not advance: ${a.pct} -> ${b.pct}`);
    assert(b.bar && b.bar !== '0%', 'boot bar not moving');
    return `${a.pct}% → ${b.pct}% (${a.step} → ${b.step})`;
  });

  await browser.click('#bootEnter');
  await browser.waitFor(`(() => { const b = document.getElementById('boot'); return !!b && (b.hidden || getComputedStyle(b).visibility === 'hidden'); })()`, 7000);
  await sleep(760);

  await check('skip button closes boot, unlocks page and marks terminal ready', async () => {
    const s = await browser.evaluate(`(() => { const b = document.getElementById('boot'); return { hidden: b.hidden, vis: getComputedStyle(b).visibility, booting: document.body.classList.contains('is-booting'), inert: document.getElementById('page').inert, ark: document.documentElement.dataset.ark, scrollY: Math.round(scrollY) }; })()`);
  assert((s.hidden === true || s.vis === 'hidden') && !s.booting && s.inert === false && s.ark === 'ready', 'boot release state wrong: ' + JSON.stringify(s));
    return 'page inert=false, boot hidden';
  });
  await check('real pointer gesture from boot gate arms original score: audio plays, time advances, UI syncs, BGM state saved', async () => {
    const readState = () => browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); return { paused: a.paused, ended: a.ended, ct: a.currentTime, duration: a.duration || 0, ready: a.readyState, bgm: document.documentElement.dataset.bgm, vol: a.volume, src: a.currentSrc, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), label: (document.querySelector('#soundBtn .sound-label') || {}).textContent || '', dock: document.getElementById('bgmDock').classList.contains('is-playing'), hero: document.body.classList.contains('hero-in-view'), meta: document.getElementById('bgmMeta').textContent, saved: localStorage.getItem('feuerwerk-bgm') }; })()`);
    const a = await readState();
    assert(a.bgm === 'playing' && a.paused === false, 'score did not start on real pointer gesture: ' + JSON.stringify(a));
  assert(a.duration > 78.5 && a.duration < 81.5, `audio duration unexpected: ${a.duration}`);
    await sleep(620);
    const b = await readState();
    assert(b.ct > a.ct + 0.25, `audio clock not advancing: ${a.ct} -> ${b.ct}`);
    assert(b.pressed === 'true' && b.dock && b.label.includes('ON') && b.saved === 'on', 'playback UI/localStorage not synced: ' + JSON.stringify(b));
    assert(b.vol > 0.25, `fade-in did not progress (volume ${b.vol})`);
    return `audio ${a.duration.toFixed(1)}s, ${a.ct.toFixed(2)}s → ${b.ct.toFixed(2)}s, vol ${b.vol.toFixed(2)}`;
  });
  await check('desktop hero uses generated AI key visual, generated field-desk postcard and no official renders', async () => {
    await browser.evaluate('window.scrollTo(0, 0)');
    await sleep(260);
    const s = await browser.evaluate(`(() => {
      const imgs = Array.from(document.querySelectorAll('#home img')).map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth, ok: i.complete }));
      const txt = (q) => { const e = document.querySelector(q); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
      return { imgs, h1: txt('#home h1'), stats: document.querySelectorAll('#home .hstat').length, identity: txt('.hero-identity'), artAlt: (document.querySelector('.hero-art') || {}).alt || '', postcard: document.querySelectorAll('.hero-postcard img').length, callouts: document.querySelectorAll('.hero-callout').length, official: imgs.filter((i) => /tanya-/i.test(i.src || '')).length };
    })()`);
    for (const need of ['assets/img/gen/imperial-capital.webp', 'assets/img/gen/keyvisual.webp', 'assets/img/gen/field-desk.webp']) assert(s.imgs.some((i) => i.src === need && i.w > 1000 && i.ok), 'generated hero image missing: ' + need);
    assert(s.h1.replace(/\s+/g, '').includes('PASSLIFE//02'), 'hero wordmark missing: ' + s.h1);
    assert(s.stats === 4 && s.identity.includes('TANYA DEGURECHAFF') && s.identity.includes('原创同人主视觉'), 'hero stats/identity wrong');
    assert(s.artAlt.includes('原创 AI 生成') && s.postcard === 1 && s.callouts === 2 && s.official === 0, 'hero attribution or generated art missing');
    return 'keyvisual + capital + field-desk loaded, 4 stats, original-art alt text';
  });
  await check('hero pointer parallax drives layered 3D stage variables (no video / no official assets)', async () => {
    const fine = await browser.evaluate(`matchMedia('(pointer:fine)').matches`);
    if (!fine) return 'skipped: headless reports coarse pointer';
    await browser.evaluate('window.scrollTo(0, 0)');
    await sleep(180);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 180, y: 240 });
    await sleep(90);
    const a = await browser.evaluate(`(() => { const o = document.getElementById('heroOperator'); return { px: o.style.getPropertyValue('--px'), py: o.style.getPropertyValue('--py'), t: getComputedStyle(o).transform }; })()`);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1000, y: 520 });
    await sleep(180);
    const b = await browser.evaluate(`(() => { const o = document.getElementById('heroOperator'); return { px: o.style.getPropertyValue('--px'), py: o.style.getPropertyValue('--py'), t: getComputedStyle(o).transform }; })()`);
    assert(a.px !== b.px || a.py !== b.py, 'parallax CSS variables did not change: ' + JSON.stringify([a, b]));
    assert(a.t !== b.t, 'hero operator transform did not respond to pointer');
    return `--px ${a.px} → ${b.px}, --py ${a.py} → ${b.py}`;
  });
  if (shotsDir) {
    await browser.evaluate(`(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); window.scrollTo(0, 0); return true; })()`);
    await sleep(280);
    await browser.shot('hero.png');
  }
  await check('floating BGM dock hides in hero, appears after hero, and pauses/resumes with persisted state', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(620);
    let s = await browser.evaluate(`(() => { const d = document.getElementById('bgmDock'), c = getComputedStyle(d); return { hero: document.body.classList.contains('hero-in-view'), op: parseFloat(c.opacity), pe: c.pointerEvents, playing: d.classList.contains('is-playing') }; })()`);
    assert(!s.hero && s.op > 0.85 && s.pe === 'auto' && s.playing, 'BGM dock not revealed after hero: ' + JSON.stringify(s));
    await browser.click('#bgmDock');
    await sleep(820);
    s = await browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); return { paused: a.paused, bgm: document.documentElement.dataset.bgm, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), meta: document.getElementById('bgmMeta').textContent, saved: localStorage.getItem('feuerwerk-bgm'), toast: document.getElementById('toast').textContent }; })()`);
    assert(s.paused && s.bgm === 'idle' && s.pressed === 'false' && s.saved === 'off', 'BGM pause failed: ' + JSON.stringify(s));
    assert(s.toast.includes('已静音'), 'BGM pause toast missing: ' + s.toast);
    await browser.click('#bgmDock');
    await sleep(760);
    s = await browser.evaluate(`(() => { const a = document.getElementById('requiemAudio'); return { paused: a.paused, ct: a.currentTime, bgm: document.documentElement.dataset.bgm, pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), saved: localStorage.getItem('feuerwerk-bgm'), meta: document.getElementById('bgmMeta').textContent }; })()`);
    assert(!s.paused && s.bgm === 'playing' && s.pressed === 'true' && s.saved === 'on' && /REQUIEM FOR THE RHINE/.test(s.meta), 'BGM resume failed: ' + JSON.stringify(s));
    return `dock visible after hero; active ${s.ct.toFixed(2)}s`;
  });
  await check('operator dossier: generated full-body + 4 generated expression crops + 5 bars + attribution + original source link', async () => {
    await browser.evaluate(`document.getElementById('operator').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(420);
    const s = await browser.evaluate(`(() => {
      const img = document.querySelector('#operator .op-art'), faces = Array.from(document.querySelectorAll('#operator .op-face')), credit = document.querySelector('.op-credit'), official = document.querySelector('#operator .op-cta a[href*="youjo-senki.jp"]'), allImgs = Array.from(document.querySelectorAll('#operator img')).map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth, ok: i.complete }));
      return { img: { src: img.getAttribute('src'), w: img.naturalWidth, ok: img.complete }, allImgs, faces: faces.map((f) => { const c = getComputedStyle(f); return { bg: c.backgroundImage, pos: c.backgroundPosition, w: Math.round(f.getBoundingClientRect().width), h: Math.round(f.getBoundingClientRect().height) }; }), bars: document.querySelectorAll('#operator .obar').length, title: document.querySelector('.op-name').textContent.replace(/\s+/g, ' ').trim(), credit: credit.textContent.replace(/\s+/g, ' ').trim(), href: official ? official.getAttribute('href') : '', quote: (document.querySelector('.op-quote') || {}).textContent || '', curator: document.querySelector('.curator h4').textContent.replace(/\s+/g, ' ').trim() };
    })()`);
    assert(s.img.ok && s.img.w === 1152 && /gen\/operator-full\.webp$/.test(s.img.src), 'generated full-body art missing: ' + JSON.stringify(s.img));
    assert(s.faces.length === 4 && s.faces.every((f) => /gen\/expression-sheet\.webp/.test(f.bg) && f.w > 50 && f.h > 50), 'generated expression crops missing: ' + JSON.stringify(s.faces));
    assert(new Set(s.faces.map((f) => f.pos)).size === 4, 'expression crops do not show four distinct quadrants');
    assert(s.allImgs.every((i) => !/tanya-/i.test(i.src || '')), 'official Tanya render still used in operator');
    assert(s.bars === 5 && /TANYA DEGURECHAFF/.test(s.title) && s.href === 'https://youjo-senki.jp/tv/character/', 'operator structure wrong');
    assert(s.credit.includes('均为原创 AI 生成同人视觉') && s.credit.includes('未复用官方立绘') && s.credit.includes('© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会'), 'operator credit wrong: ' + s.credit);
    assert(/PASSLIFE02/.test(s.curator) && /创意工程师/.test(s.curator), 'curator line wrong');
return `full-body ${s.img.w}px + 4 generated faces; source ${s.href.replace(/^https?:\/\//, '')}`;
  });

  await check('records deck renders 7 generated-art cards; next/prev switches dossier and link', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(420);
    const read = () => browser.evaluate(`(() => ({ active: window.__arkDeck.active, no: document.getElementById('recNo').textContent, repo: document.getElementById('recRepo').textContent, title: document.getElementById('recTitle').textContent, tag: document.getElementById('recTag').textContent, brief: document.getElementById('recBrief').textContent, tags: document.querySelectorAll('#recTags span').length, cards: document.querySelectorAll('#deckCards .dcard').length, act: document.querySelectorAll('#deckCards .dcard.is-active').length, link: document.getElementById('recLink').getAttribute('href'), dots: document.querySelectorAll('#recDots button').length, art: document.querySelectorAll('#deckCards .dcard svg').length }))()`);
    const a = await read();
    assert(a.active === 0 && a.no === '01' && a.repo === 'automoth' && a.title === '正则夜航工作台', 'initial dossier wrong: ' + JSON.stringify(a));
    assert(a.cards === 7 && a.act === 1 && a.dots === 7 && a.art >= 7 && a.brief.length > 20 && a.tags >= 3 && /^https:\/\//.test(a.link), 'deck structure wrong');
await browser.click('#recNext');
    await sleep(720);
    const b = await read();
    assert(b.active === 1 && b.no === '02' && b.repo !== a.repo && b.title !== a.title && b.link !== a.link, 'next did not switch dossier: ' + JSON.stringify(b));
    await browser.click('#recPrev');
    await sleep(700);
    const c = await read();
    assert(c.active === 0 && c.repo === 'automoth' && c.title === a.title, 'prev did not restore dossier');
    return `${a.cards} artist cards; ${a.repo} → ${b.repo} → ${c.repo}`;
  });
  await check('records deck drag advances the cover-flow carousel', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(250);
    await browser.drag('#deck', -150, 0);
    await sleep(850);
    const s = await browser.evaluate(`(() => ({ active: window.__arkDeck.active, repo: document.getElementById('recRepo').textContent, act: document.querySelectorAll('#deckCards .dcard.is-active').length }))()`);
    assert(s.active === 1 && s.act === 1, 'deck drag did not advance one card: ' + JSON.stringify(s));
    await browser.evaluate('window.__arkDeck.select(0)');
    await sleep(280);
    return 'drag -150px → next dossier';
  });
  await check('full dossier modal opens for a generated-art record, traps focus, closes with Esc and close button', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(260);
    await browser.click('#recOpen');
    await sleep(560);
    let s = await browser.evaluate(`(() => { const f = document.getElementById('folio'), d = document.getElementById('folioDialog'), c = document.getElementById('folioContent'), a = document.activeElement; return { open: f.classList.contains('is-open'), hidden: f.getAttribute('aria-hidden'), title: (document.getElementById('folioTitle') || {}).textContent || '', svg: c.querySelectorAll('svg').length, contentLen: c.innerText.length, live: c.innerText.includes('LIVE DEMO') || c.innerText.includes('在线体验'), focusInside: f.contains(a), bodyOverflow: getComputedStyle(document.body).overflow, dialogScroll: d.scrollHeight > d.clientHeight + 2 }; })()`);
    assert(s.open && s.hidden === 'false' && /正则夜航工作台/.test(s.title) && s.svg >= 1 && s.contentLen > 250, 'dossier modal not populated: ' + JSON.stringify(s));
    assert(s.focusInside, 'focus did not move into modal');
    if (shotsDir) await browser.shot('modal.png');
    await browser.key('Escape', 'Escape', 27);
    await sleep(380);
    s = await browser.evaluate(`(() => { const f = document.getElementById('folio'); return { open: f.classList.contains('is-open'), hidden: f.getAttribute('aria-hidden'), focus: document.activeElement ? document.activeElement.id : '', locked: document.body.classList.contains('modal-open') || document.body.classList.contains('no-scroll') }; })()`);
    assert(!s.open && s.hidden === 'true', 'Esc did not close dossier: ' + JSON.stringify(s));
    await browser.click('#recOpen');
    await sleep(520);
    await browser.click('#folioClose');
    await sleep(380);
    s = await browser.evaluate(`document.getElementById('folio').classList.contains('is-open')`);
    assert(s === false, 'close button did not close dossier');
    return 'open → focus inside → Esc close → reopen → close button';
  });
  await check('PRTS external link gate animates over generated capital, is cancellable with Esc, and restores focus/inert', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' }); const t = document.getElementById('toast'); if (t) t.classList.remove('is-show');`);
    await sleep(250);
    const href = await browser.evaluate(`document.getElementById('recLink').getAttribute('href')`);
    await browser.click('#recLink');
    await sleep(470);
    let s = await browser.evaluate(`(() => { const v = document.getElementById('linkVeil'); const bg = v.querySelector('.lv-bg'); return { open: v.classList.contains('is-open'), aria: v.getAttribute('aria-hidden'), pct: parseInt(document.getElementById('lvPct').textContent, 10) || 0, title: document.getElementById('lvTitle').textContent, dest: document.getElementById('lvDest').textContent, host: document.getElementById('lvHost').textContent, log: document.getElementById('lvLog').textContent, inert: document.getElementById('page').inert, veilBody: document.body.classList.contains('veil-open'), focus: document.activeElement ? document.activeElement.id : '', bg: bg ? bg.naturalWidth : 0, bgSrc: bg ? bg.getAttribute('src') : '' }; })()`);
  assert(s.open && s.aria === 'false' && s.pct > 20 && s.title === 'DEPLOYING LINK' && s.dest === 'AUTOMOTH' && s.host === 'passlife02.github.io', 'link veil not animating: ' + JSON.stringify(s));
    assert(s.inert && s.veilBody && s.focus === 'lvCancel' && s.bg === 1536 && /gen\/imperial-capital\.webp$/.test(s.bgSrc), 'link veil background/focus/inert wrong: ' + JSON.stringify(s));
    assert(/https:\/\/passlife02\.github\.io\/automoth\//.test(href), 'unexpected live demo href: ' + href);
await sleep(170);
    const pct2 = await browser.evaluate(`parseInt(document.getElementById('lvPct').textContent, 10) || 0`);
    assert(pct2 > s.pct, `link veil percentage stuck: ${s.pct} -> ${pct2}`);
    await browser.key('Escape', 'Escape', 27);
    await sleep(620);
    s = await browser.evaluate(`(() => { const v = document.getElementById('linkVeil'); return { open: v.classList.contains('is-open'), out: v.classList.contains('is-out'), aria: v.getAttribute('aria-hidden'), inert: document.getElementById('page').inert, veilBody: document.body.classList.contains('veil-open'), focus: document.activeElement ? document.activeElement.id : '' }; })()`);
    assert(!s.open && !s.out && s.aria === 'true' && s.inert === false && s.veilBody === false && s.focus === 'recLink', 'link veil cancel/cleanup wrong: ' + JSON.stringify(s));
    return `${s.dest || ''} veil ${s.pct || ''}`;
  });
  await check('Kriegsspiel interlude loads the generated still-life, stays readable and links back to neural map', async () => {
    await browser.evaluate(`document.getElementById('notes').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(380);
    const s = await browser.evaluate(`(() => { const im = document.querySelector('.inter-bg'), h = document.querySelector('.inter-script'), q = document.querySelector('.inter-quote'), l = document.querySelector('.inter-link'); return { w: im ? im.naturalWidth : 0, ok: im ? im.complete : false, src: im ? im.getAttribute('src') : '', script: h ? h.textContent : '', quote: q ? q.textContent.replace(/\s+/g, ' ').trim() : '', href: l ? l.getAttribute('href') : '', seall: document.querySelectorAll('.inter-seal').length, shade: getComputedStyle(document.querySelector('.inter-shade')).backgroundImage }; })()`);
    assert(s.ok && s.w === 1536 && /gen\/field-desk\.webp$/.test(s.src), 'generated field desk image did not load');
    assert(s.script === 'Kriegsspiel' && s.quote.includes('都要对得起真实的时间') && s.href === '#neural' && s.seall === 1, 'interlude copy/link wrong: ' + JSON.stringify(s));
    assert(s.shade !== 'none', 'interlude shade layer missing');
    if (shotsDir) await browser.shot('interlude.png');
    return '1536px generated still-life + Kriegsspiel quote + #neural link';
  });
  await check('neural link canvas: 20 nodes, next switches to archive record, panel syncs, preview opens for archive repo', async () => {
    await browser.evaluate(`document.getElementById('neural').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(620);
    let s = await browser.evaluate(`(() => { const c = document.getElementById('neuralCanvas'), r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), cw: c.width, ch: c.height, active: window.__arkNeural.active, no: document.getElementById('npNo').textContent, title: document.getElementById('npTitle').textContent, cn: document.getElementById('npCn').textContent, type: document.getElementById('npType').textContent, index: document.getElementById('npIndex').textContent, pos: document.getElementById('npPos').textContent, links: document.querySelectorAll('#neural .np-actions a').length }; })()`);
    assert(s.w > 700 && s.h > 360 && s.cw > 700 && s.ch > 360, 'neural canvas too small: ' + JSON.stringify(s));
    assert(s.active === 0 && s.no === 'W.01' && s.title === 'automoth' && /正则夜航工作台/.test(s.cn) && s.type === 'FEATURED BUILD' && s.index === '01 / 20', 'neural initial state wrong: ' + JSON.stringify(s));
    const t0 = s.title;
    await browser.click('#npNext');
    await sleep(260);
    s = await browser.evaluate(`(() => ({ active: window.__arkNeural.active, title: document.getElementById('npTitle').textContent, index: document.getElementById('npIndex').textContent, pos: document.getElementById('npPos').textContent }))()`);
    assert(s.active === 1 && s.title !== t0 && s.index === '02 / 20' && s.pos === '02 / 20', 'neural next failed: ' + JSON.stringify(s));
    await browser.evaluate('window.__arkNeural.select(7)');
    await sleep(300);
    s = await browser.evaluate(`(() => ({ active: window.__arkNeural.active, title: document.getElementById('npTitle').textContent, type: document.getElementById('npType').textContent, kg: document.getElementById('npGhost').textContent, repo: document.getElementById('npRepo').getAttribute('href') }))()`);
    assert(s.active === 7 && s.type === 'ARCHIVE REPO' && /mythlings/i.test(s.repo) && /mythlings/i.test(s.title), 'archive node state wrong: ' + JSON.stringify(s));
    await browser.click('#npOpen');
    await sleep(560);
    s = await browser.evaluate(`(() => { const f = document.getElementById('folio'), c = document.getElementById('folioContent'); return { open: f.classList.contains('is-open'), title: (document.getElementById('folioTitle') || {}).textContent || '', text: c.innerText.slice(0, 500) }; })()`);
    assert(s.open && /mythlings/i.test(s.title + ' ' + s.text), 'archive dossier did not open from neural panel: ' + JSON.stringify({ open: s.open, title: s.title }));
    if (shotsDir) await browser.shot('archive-modal.png');
    await browser.key('Escape', 'Escape', 27);
    await sleep(360);
    await browser.evaluate('window.__arkNeural.select(0)');
    return 'canvas ' + '≥' + ' 20 nodes via __arkNeural; automoth → #02 → archive #08 modal';
  });
  await check('modules + contact: 5 module rows, 6 channel cards (2 linked / 4 honest pending), note is a normal block, copy feedback works', async () => {
    await browser.evaluate(`document.getElementById('modules').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(350);
    let s = await browser.evaluate(`(() => ({ mods: document.querySelectorAll('#modList > *').length, modText: document.getElementById('modList').innerText.replace(/\s+/g, ' '), modSvg: document.querySelectorAll('#modList svg').length }))()`);
    assert(s.mods === 5 && /工具与算法/.test(s.modText) && /游戏与实验/.test(s.modText), 'modules list wrong: ' + JSON.stringify(s));
    await browser.evaluate(`document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(420);
    s = await browser.evaluate(`(() => { const g = document.getElementById('channelGrid'), n = document.querySelector('.channel-note'), cs = getComputedStyle(n); const chs = Array.from(g.querySelectorAll('.channel')); return { channels: chs.length, pending: g.querySelectorAll('.channel.is-pending').length, linked: chs.filter((c) => !c.classList.contains('is-pending')).length, count: document.getElementById('channelCount').textContent, noteDisplay: cs.display, noteOverflow: n.scrollWidth > n.clientWidth + 1, noteText: n.innerText.replace(/\s+/g, ' '), btn: document.getElementById('copyBtn').innerText, avatar: document.querySelector('.contact-avatar') ? document.querySelector('.contact-avatar').naturalWidth : (document.querySelector('#contact img') || {}).naturalWidth || 0 }; })()`);
    assert(s.channels === 6 && s.pending === 4 && s.linked === 2 && /02 \/ 06 LINKED/.test(s.count), 'channel console wrong: ' + JSON.stringify(s));
    assert(s.noteDisplay === 'block' && !s.noteOverflow && /待绑定/.test(s.noteText) && /public'?|公开/.test(s.noteText), 'channel note block/overflow wrong: ' + JSON.stringify({ d: s.noteDisplay, o: s.noteOverflow }));
    await browser.click('#copyBtn');
    await sleep(280);
    s = await browser.evaluate(`(() => ({ toast: document.getElementById('toast').textContent, btn: document.getElementById('copyBtn').innerText, clip: navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText().catch(() => '') : '' }))()`);
    assert(/passlife02/i.test(s.toast) || /已复制/.test(s.btn) || s.clip === 'passlife02', 'copy feedback did not show: ' + JSON.stringify(s));
    return `5 modules, 6 channels (${s.channels || 6}): 2 linked / 4 pending; copy feedback: ${s.btn.trim().replace(/\s+/g, ' ')}`;
  });

  section('Mobile — responsive hero, generated operator, menu, deck, neural, channels (390 × 844)');
  await browser.metrics(390, 844, true);
  await browser.goto(base + '?skipboot=1&bp=mobile');
  await browser.forceReveal();
  await browser.evaluate('window.scrollTo(0, 0)');
  await sleep(360);
  await check('mobile 390: no horizontal overflow, generated hero fills viewport and brand fits on one line', async () => {
    const s = await browser.evaluate(`(() => {
      const sw = document.documentElement.scrollWidth, iw = innerWidth, brand = document.querySelector('.brand'), img = document.querySelector('.hero-art'), bg = document.querySelector('.hero-bgimg');
      const id = document.querySelector('.hero-identity span'), st = document.querySelector('.hero-stamp');
      const range = document.createRange(); range.selectNodeContents(id); const ir = range.getBoundingClientRect(), sr = st.getBoundingClientRect();
      const overlap = !(sr.right < ir.left || sr.left > ir.right || sr.bottom < ir.top || sr.top > ir.bottom);
      const fs = id ? getComputedStyle(id) : null;
      return { sw, iw, h: document.documentElement.scrollHeight, brandW: Math.round(brand.getBoundingClientRect().width), brandH: Math.round(brand.getBoundingClientRect().height), art: img ? img.naturalWidth : 0, bg: bg ? bg.naturalWidth : 0, stats: document.querySelectorAll('.hstat').length, postcard: getComputedStyle(document.querySelector('.hero-postcard')).display, overlap, nameVis: fs ? (fs.visibility !== 'hidden' && fs.display !== 'none' && parseFloat(fs.opacity || '1') > 0.5) : false };
    })()`);
    assert(s.sw <= s.iw + 1, `mobile overflow: ${s.sw} > ${s.iw}`);
    assert(s.art === 1536 && s.bg === 1536 && s.stats === 4 && s.nameVis && s.overlap === false, 'mobile hero structure wrong: ' + JSON.stringify(s));
    assert(s.postcard === 'none' || s.postcard === 'hidden', 'postcard should be hidden on small screens: ' + s.postcard);
    return `sw ${s.sw}/${s.iw}, doc ${s.h}px, name clear`;
  });
  await check('mobile 390: generated full-body + 4 expression crops visible; operator cards stack inside viewport', async () => {
    await browser.evaluate(`document.getElementById('operator').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await browser.waitFor(`(() => { const i = document.querySelector('.op-art'); return !!i && i.complete && i.naturalWidth > 0; })()`, 6000);
    await sleep(360);
    const s = await browser.evaluate(`(() => { const img = document.querySelector('.op-art'), vec = document.querySelector('.op-visual').getBoundingClientRect(), data = document.querySelector('.op-data').getBoundingClientRect(), faces = Array.from(document.querySelectorAll('.op-face')); return { w: img.naturalWidth, ok: img.complete, visW: Math.round(vec.width), visL: Math.round(vec.left), visR: Math.round(vec.right), dataW: Math.round(data.width), dataL: Math.round(data.left), dataR: Math.round(data.right), faces: faces.length, faceBg: faces.map((f) => getComputedStyle(f).backgroundImage).filter((v) => v.includes('expression-sheet')).length, stats: document.querySelectorAll('.obar').length, iw: innerWidth, credit: (document.querySelector('.op-credit') || {}).textContent || '' }; })()`);
    assert(s.ok && s.w === 1152 && s.faces === 4 && s.faceBg === 4 && s.stats === 5, 'mobile operator content wrong: ' + JSON.stringify(s));
    assert(s.visL >= -2 && s.visR <= s.iw + 2 && s.dataL >= -2 && s.dataR <= s.iw + 2, 'mobile operator columns overflow: ' + JSON.stringify(s));
    assert(s.credit.includes('原创 AI 生成同人视觉'), 'mobile credit missing');
    return `operator visual ${s.visW}px + copy ${s.dataW}px inside ${s.iw}px`;
  });
  await check('mobile menu opens as a styled overlay, focuses first link, closes with Esc and restores focus', async () => {
    await browser.evaluate('window.scrollTo(0, 0)');
    await sleep(250);
    await browser.click('#menuBtn');
    await sleep(360);
    let s = await browser.evaluate(`(() => { const m = document.getElementById('mobileMenu'), b = document.getElementById('menuBtn'), a = document.activeElement, cs = getComputedStyle(m); return { open: m.classList.contains('is-open'), aria: m.getAttribute('aria-hidden'), inert: m.inert, expanded: b.getAttribute('aria-expanded'), body: document.body.classList.contains('menu-open'), vis: cs.visibility, op: parseFloat(cs.opacity), focus: a ? a.tagName + ':' + (a.getAttribute('href') || '') : '', firstHref: (m.querySelector('a') || {}).getAttribute ? m.querySelector('a').getAttribute('href') : '' }; })()`);
    assert(s.open && s.aria === 'false' && s.inert === false && s.expanded === 'true' && s.body && s.vis === 'visible' && s.op > 0.8, 'mobile menu did not open: ' + JSON.stringify(s));
    assert(s.focus === 'A:' + s.firstHref, 'focus not on first menu link: ' + s.focus + ' vs ' + s.firstHref);
    if (shotsDir) { await browser.shot('mobile-menu.png'); }
    await browser.key('Escape', 'Escape', 27);
    await sleep(360);
    s = await browser.evaluate(`(() => { const m = document.getElementById('mobileMenu'), b = document.getElementById('menuBtn'); return { open: m.classList.contains('is-open'), aria: m.getAttribute('aria-hidden'), expanded: b.getAttribute('aria-expanded'), focus: document.activeElement ? document.activeElement.id : '' }; })()`);
    assert(!s.open && s.aria === 'true' && s.expanded === 'false' && s.focus === 'menuBtn', 'mobile menu close state wrong: ' + JSON.stringify(s));
    if (shotsDir) { await browser.evaluate('window.scrollTo(0,0)'); await sleep(160); await browser.shot('mobile-hero.png'); }
    return 'menu open + first link focused → Esc closes + focus restored';
  });
  await check('mobile deck + neural + channels remain usable: next works, 20-node canvas fits, note has no overflow', async () => {
    await browser.evaluate(`document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(350);
    let s = await browser.evaluate(`(() => ({ cards: document.querySelectorAll('#deckCards .dcard').length, a: window.__arkDeck.active }))()`);
    assert(s.cards === 7 && s.a === 0, 'mobile deck initial wrong');
    await browser.click('#recNext');
    await sleep(680);
    s = await browser.evaluate(`(() => ({ a: window.__arkDeck.active, no: document.getElementById('recNo').textContent }))()`);
    assert(s.a === 1 && s.no === '02', 'mobile next failed: ' + JSON.stringify(s));
    await browser.evaluate(`document.getElementById('neural').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(450);
    s = await browser.evaluate(`(() => { const c = document.getElementById('neuralCanvas').getBoundingClientRect(); return { w: Math.round(c.width), h: Math.round(c.height), active: window.__arkNeural.active, title: document.getElementById('npTitle').textContent }; })()`);
assert(s.w > 300 && s.h > 260 && s.active === 0 && s.title === 'automoth', 'mobile neural canvas wrong: ' + JSON.stringify(s));
    await browser.evaluate(`document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'start' })`);
    await sleep(350);
    s = await browser.evaluate(`(() => { const n = document.querySelector('.channel-note'); return { channels: document.querySelectorAll('#channelGrid .channel').length, pending: document.querySelectorAll('#channelGrid .channel.is-pending').length, noteDisplay: getComputedStyle(n).display, noteOverflow: n.scrollWidth > n.clientWidth + 1, sw: document.documentElement.scrollWidth, iw: innerWidth }; })()`);
    assert(s.channels === 6 && s.pending === 4 && s.noteDisplay === 'block' && !s.noteOverflow && s.sw <= s.iw + 1, 'mobile channels wrong: ' + JSON.stringify(s));
    return 'deck NEXT → 02, neural canvas fits, 6 channels / 4 pending, note clean';
  });
  if (shotsDir) {
    await browser.goto(base + '?skipboot=1&bp=mobile-shots');
    await browser.forceReveal();
    await browser.evaluate(`(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); window.scrollTo(0,0); const bg = document.getElementById('bgmDock'); if (bg) bg.style.display = 'none'; return true; })()`);
    await sleep(360);
    await browser.shot('mobile-hero.png');
    await browser.evaluate(`window.scrollTo(0,0)`);
    await sleep(160);
    await browser.shot('mobile-full.png', true);
    await browser.evaluate(`document.getElementById('recOpen').click()`);
    await sleep(560);
    await browser.shot('mobile-modal.png');
    await browser.evaluate(`document.getElementById('folioClose').click()`);
  }

  section('Responsive sweep & reduced-motion');
  await browser.evaluate(`localStorage.removeItem('feuerwerk-bgm')`).catch(() => {});
  for (const [w, h] of [[320, 700], [360, 780], [768, 1024], [1024, 768], [1920, 1080]]) {
    await check(`${w} × ${h}: no horizontal overflow, all v6 key blocks and generated art fit`, async () => {
      await browser.metrics(w, h, w <= 768);
      await browser.goto(base + `?skipboot=1&bp=${w}`);
      await browser.forceReveal();
      await sleep(240);
      const s = await browser.evaluate(`(() => {
        const r = (q) => { const el = document.querySelector(q); if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), l: Math.round(b.left), r: Math.round(b.right), h: Math.round(b.height) }; };
        const names = ['#home', '#operator', '.op-gridwrap', '#records', '#deck', '#neural', '.neural-stage', '#notes', '#modules', '#modList', '#contact', '.channel-panel', '.site-foot'];
        const range = document.createRange(); range.selectNodeContents(document.querySelector('.hero-identity span'));
        const ident = range.getBoundingClientRect(), stamp = document.querySelector('.hero-stamp').getBoundingClientRect();
        const overlap = !(stamp.right < ident.left || stamp.left > ident.right || stamp.bottom < ident.top || stamp.top > ident.bottom);
        const imgs = Array.from(document.querySelectorAll('main img')).filter((i) => i.getAttribute('src')).map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }));
        return { sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight, overlap, blocks: Object.fromEntries(names.map((n) => [n, r(n)])), cards: document.querySelectorAll('#deckCards .dcard').length, imgs };
      })()`);
      assert(s.sw <= s.iw + 1, `overflow: sw ${s.sw} > ${s.iw}`);
      assert(s.cards === 7 && s.overlap === false, `cards or Tanya name overlap wrong: ${JSON.stringify({ cards: s.cards, overlap: s.overlap })}`);
      for (const [name, b] of Object.entries(s.blocks)) assert(b && b.w > 80 && b.l >= -2 && b.r <= s.iw + 2, `block out of bounds: ${name} ${JSON.stringify(b)}`);
      assert(s.imgs.every((i) => i.ok), 'broken image in main: ' + JSON.stringify(s.imgs.filter((i) => !i.ok)));
      return `doc ${s.iw}×${s.h}, ${Object.keys(s.blocks).length} blocks fit, Tanya name clear`;
    });
  }
  await check('prefers-reduced-motion: skips boot immediately, reveals everything, disables smooth motion, still interactive', async () => {
    await browser.metrics(1440, 1000, false);
    await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await browser.goto(base + '?verify=reduced-motion');
    await sleep(360);
    const s = await browser.evaluate(`(() => { const boot = document.getElementById('boot'), anim = getComputedStyle(document.querySelector('.stage-ring')).animationDuration, anim2 = getComputedStyle(document.querySelector('.boot-key')).animationDuration; return { hidden: boot.hidden, vis: getComputedStyle(boot).visibility, booting: document.body.classList.contains('is-booting'), ready: document.documentElement.dataset.ark, inert: document.getElementById('page').inert, reveals: document.querySelectorAll('[data-reveal].is-in').length, total: document.querySelectorAll('[data-reveal]').length, anim, anim2, cards: document.querySelectorAll('#deckCards .dcard').length, deck: window.__arkDeck.active, neural: window.__arkNeural.active }; })()`);
    assert((s.hidden === true || s.vis === 'hidden') && !s.booting && s.ready === 'ready' && !s.inert, 'reduced-motion did not skip boot: ' + JSON.stringify(s));
    assert(s.reveals === s.total && s.cards === 7 && s.deck === 0 && s.neural === 0, 'reduced-motion content incomplete: ' + JSON.stringify(s));
    assert(parseFloat(s.anim) <= 0.001, 'animations still running: ' + s.anim);
    await browser.send('Emulation.setEmulatedMedia', { features: [] });
    return `boot skipped, ${s.reveals}/${s.total} revealed, animation ${s.anim}`;
  });

  section('Runtime audit');
await check('final console + network audit is clean (0 uncaught errors)', async () => {
assert(browser.errors.length === 0, browser.errors.slice(0, 4).join(' | '));
return '0 console errors / failed requests';
});

if (shotsDir) {
  await browser.metrics(1440, 1000, false);
  await browser.goto(base + '?skipboot=1&bp=doc-desktop');
  await browser.forceReveal();
  await browser.evaluate(`(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); const d = document.getElementById('bgmDock'); if (d) d.style.display = 'none'; window.scrollTo(0, 0); return true; })()`);
  await sleep(380);
  await browser.shot('desktop-full.png', true);
  await browser.evaluate(`(() => { const d = document.getElementById('bgmDock'); if (d) d.style.display = ''; document.getElementById('records').scrollIntoView({ behavior: 'instant', block: 'start' }); return true; })()`);
  await sleep(300);
  await browser.click('#recLink');
  await sleep(470);
  await browser.shot('link-veil.png');
  await browser.key('Escape', 'Escape', 27);
  await sleep(600);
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
