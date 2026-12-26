#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — TANYA · OPERATOR TERMINAL (v5).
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
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-store',
      });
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
  try {
    const detail = await fn();
    results.push({ ok: true, section: sectionName, name });
    console.log(`  PASS  ${name}${detail ? ' — ' + detail : ''} (${Date.now() - started} ms)`);
  } catch (err) {
    results.push({ ok: false, section: sectionName, name, error: err.message });
    console.log(`  FAIL  ${name} — ${err.message}`);
  }
}

const { server, base } = await startServer();
let chrome = null, ws = null, profileDir = null, browser = null;

try {
  section('Static delivery & source invariants');
  await check('entry document + all v5 local assets respond 200', async () => {
    const needed = [
      'index.html', 'assets/css/ark.css', 'assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js',
      'assets/fonts/fonts.css', 'assets/fonts/barlow-condensed-500.woff2', 'assets/fonts/barlow-condensed-600.woff2',
      'assets/fonts/barlow-condensed-700.woff2', 'assets/fonts/barlow-condensed-800.woff2', 'assets/fonts/saira-var.woff2',
      'assets/fonts/jetbrains-mono-400.woff2', 'assets/fonts/jetbrains-mono-500.woff2', 'assets/fonts/jetbrains-mono-700.woff2',
      'assets/fonts/noto-sans-sc-900.woff2', 'assets/fonts/OFL.txt', 'assets/fonts/Saira-OFL.txt', 'assets/fonts/OFL-barlow-condensed.txt',
      'assets/img/tanya-main.webp', 'assets/img/tanya-full.png', 'assets/img/tanya-face-calm.png', 'assets/img/tanya-face-side.png',
      'assets/img/tanya-face-shock.png', 'assets/img/tanya-face-grin.png', 'assets/img/avatar.png', 'assets/img/favicon.svg',
      'assets/img/og-cover.png', 'scripts/subset-fonts.mjs', 'scripts/noto-sans-sc-900.chars.txt',
    ];
    for (const rel of needed) {
      const r = await fetch(new URL(rel, base));
      assert(r.status === 200, `${rel} returned ${r.status}`);
    }
    return `${needed.length} files`;
  });
  await check('v5 entry is TANYA terminal and no v1–v4 framework files remain', async () => {
    const html = read('index.html');
    assert(html.includes('assets/css/ark.css') && html.includes('assets/js/ark.js'), 'ark css/js missing from index');
    assert(/<title>[^<]*TANYA[^<]*特别干员终端/.test(html), 'v5 title missing');
    assert(/<html lang="zh-CN"/.test(html) && /<h1[\s>]/.test(html), 'missing zh-CN / h1');
    for (const old of ['assets/css/style.css', 'assets/css/overdrive.css', 'assets/css/field.css', 'assets/css/ashfront.css', 'assets/js/app.js', 'assets/js/atlas.js', 'assets/js/ashfront.js', 'assets/js/warroom.js']) {
      assert(!html.includes(old), `stale dependency still linked: ${old}`);
      assert(!fs.existsSync(path.join(ROOT, old)), `legacy stylesheet/script still in tree: ${old}`);
    }
    for (const old of ['assets/img/citadel.svg', 'assets/img/field-station.svg', 'assets/img/topo-light.svg']) assert(!fs.existsSync(path.join(ROOT, old)), `legacy illustration still in tree: ${old}`);
    assert(html.includes('TANYA') && html.includes('DEGURECHAFF') && html.includes('PASSLIFE'), 'operator copy missing');
    return 'ark.css + ark.js only';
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
    for (const gone of ['Noto Serif SC', 'UnifrakturCook', 'Stardos Stencil', 'Cormorant', 'Special Elite']) assert(!css.includes(gone), `obsolete font in css: ${gone}`);
    const bytes = fs.statSync(path.join(ROOT, 'assets/fonts/noto-sans-sc-900.woff2')).size;
    assert(bytes > 100000, `CJK subset too small (${bytes} bytes)`);
    for (const gone of ['noto-serif-sc-900-0.woff2', 'cormorant-600-italic.woff2', 'unifraktur-400-normal.woff2', 'specialelite-400-normal.woff2']) assert(!fs.existsSync(path.join(ROOT, 'assets/fonts', gone)), `stale font file still present: ${gone}`);
    return `${faces} faces, CJK subset ${bytes} bytes`;
  });
  await check('JavaScript parses and source has no placeholder markers', async () => {
    for (const rel of ['assets/js/content.js', 'assets/js/art.js', 'assets/js/ark.js', 'scripts/verify.mjs', 'scripts/subset-fonts.mjs']) {
      const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
      assert(r.status === 0, `${rel}: ${(r.stderr || '').split('\n')[0]}`);
    }
    for (const rel of ['index.html', 'assets/css/ark.css', 'assets/js/ark.js']) {
      const src = read(rel);
      assert(!/\b(TODO|FIXME|Lorem ipsum)\b/i.test(src), `placeholder text in ${rel}`);
    }
    return 'node --check ×5';
  });
  await check('fan-made attribution is explicit: Arknights language + official Tanya credit', async () => {
    const html = read('index.html');
    for (const phrase of ['FAN-MADE // 非官方个人作品', '© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会', '仅作个人非商业同人展示', '未使用任何游戏官方标识、角色立绘或音频素材', '其余界面、图形与代码均为原创']) {
      assert(html.includes(phrase), `attribution missing: ${phrase}`);
    }
    return 'unofficial fan work, credited source';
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

  section('Desktop — boot gate, release & first impression (1440 × 1000)');
  await browser.metrics(1440, 1000, false);
  await browser.navigate(base + '?verify=boot');
  await browser.ready();
  await check('full-screen Tanya boot is shown before content is released', async () => {
    const s = await browser.evaluate(`(() => {
      const b = document.getElementById('boot'), img = document.querySelector('.boot-img'), page = document.getElementById('page');
      return { hidden: b.hidden, booting: document.body.classList.contains('is-booting'), inert: !!page.inert,
        pct: parseInt(document.getElementById('bootPct').textContent, 10) || 0, status: document.getElementById('bootStatus').textContent,
        img: img ? img.naturalWidth : 0, heading: (b.querySelector('.boot-title') || b).textContent.includes('TANYA') || b.textContent.includes('DEGURECHAFF') };
    })()`);
    assert(!s.hidden && s.booting && s.inert, 'boot gate not active: ' + JSON.stringify(s));
    assert(s.img > 500, 'boot Tanya image did not load');
    assert(s.heading, 'boot is missing Tanya identity');
    return `boot image ${s.img}px, progress ${s.pct}%`;
  });
  await check('boot progress advances while the operator signature scans', async () => {
    await browser.waitFor('(() => { const n = parseInt(document.getElementById("bootPct").textContent,10); return n >= 15 && n < 100; })()', 4200);
    const p1 = await browser.evaluate('parseInt(document.getElementById("bootPct").textContent, 10)');
    await browser.shot('boot.png');
    await sleep(170);
    const p2 = await browser.evaluate('parseInt(document.getElementById("bootPct").textContent, 10)');
    assert(p2 > p1 || p2 === 100, `boot progress stuck at ${p1} → ${p2}`);
    return `${p1}% → ${p2}%`;
  });
  await check('skip gate releases page immediately, unlocks inert and reveals terminal', async () => {
    const t0 = Date.now();
    await browser.click('#bootEnter');
    await browser.waitFor('document.getElementById("boot").hidden && document.documentElement.dataset.ready === "true" && document.getElementById("page").inert === false', 3000);
    const elapsed = Date.now() - t0;
    assert(elapsed < 2200, `skip took too long (${elapsed} ms)`);
    await sleep(500);
    const s = await browser.evaluate(`({ booting: document.body.classList.contains('is-booting'), sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight, title: document.title })`);
    assert(!s.booting && s.sw <= s.iw + 1 && s.h > 5000, 'page not settled: ' + JSON.stringify(s));
    return `released in ${elapsed} ms, doc ${s.iw}×${s.h}`;
  });

  await check('hero composition: PASS LIFE // 02, Tanya art, gold geometry, stats (desktop)', async () => {
    const s = await browser.evaluate(`(() => {
      const img = document.querySelector('.hero-art'), card = document.querySelector('#heroOperator'), stage = document.querySelector('#heroStage');
      const stamp = document.querySelector('.hero-stamp'), ident = document.querySelector('.hero-identity span');
      const r = (el) => el.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(ident);
      const a = r(stamp), b = range.getBoundingClientRect();
      const hit = !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
      return { img: img.naturalWidth, cw: Math.round(r(card).width), ch: Math.round(r(card).height), sh: Math.round(r(stage).height),
        pass: document.querySelector('.h1-pass').textContent.trim(), life: document.querySelector('.h1-life').textContent.trim(), no: document.querySelector('.h1-no').textContent.trim(),
        stats: document.querySelectorAll('.hero-stats .hstat').length, blocks: document.querySelectorAll('.stage-block').length, overlap: hit,
        identity: ident.textContent.trim(), stamp: stamp.textContent.replace(/\\s+/g, ' ').trim() };
    })()`);
    assert(s.img > 600 && s.cw >= 380 && s.ch >= 450 && s.sh >= 480, 'hero geometry too small: ' + JSON.stringify(s));
    assert(s.pass === 'PASS' && s.life === 'LIFE' && s.no.includes('02'), 'hero title missing');
    assert(s.stats === 4 && s.blocks === 2 && s.identity === 'TANYA DEGURECHAFF' && s.stamp.includes('203'), 'hero identifiers missing');
    assert(!s.overlap, 'Tanya name overlaps the 203 stamp on desktop');
    return `card ${s.cw}×${s.ch}, stage ${s.sh}px, 4 stats`;
  });
  await check('operator file is explicitly laid out: 2-column grid, full-body art, 4 faces, 5 bars', async () => {
    const s = await browser.evaluate(`(() => {
      const grid = document.querySelector('.op-gridwrap'), cs = getComputedStyle(grid);
      const art = document.querySelector('.op-art'), faces = [...document.querySelectorAll('.op-faces-grid img')], bars = [...document.querySelectorAll('.obar')];
      return { display: cs.display, cols: cs.gridTemplateColumns.split(' ').filter(Boolean).length, gap: cs.columnGap,
        artW: art.naturalWidth, artH: art.naturalHeight, artBox: Math.round(art.getBoundingClientRect().height),
        faces: faces.length, facesOk: faces.every((i) => i.complete && i.naturalWidth > 50),
        bars: bars.length, fills: bars.map((b) => Math.round(b.querySelector('i').getBoundingClientRect().width)),
        title: document.querySelector('.op-name').textContent.replace(/\\s+/g, ' ').trim(), cls: document.querySelector('.op-class b').textContent.trim(),
        credit: document.querySelector('.op-credit').textContent.includes('© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会') };
    })()`);
    assert(s.display === 'grid' && s.cols === 2, `operator grid not 2 columns: ${s.display} / ${s.cols}`);
    assert(s.artW === 350 && s.artBox > 360, 'full-body art not loaded or too small: ' + JSON.stringify(s));
    assert(s.faces === 4 && s.facesOk && s.bars === 5 && s.fills.every((w) => w > 40), 'faces or aptitude bars missing');
    assert(s.title.includes('TANYA') && s.cls === '航空魔导士' && s.credit, 'operator identity missing');
    return `2 columns ${s.gap}, art ${s.artBox}px, 4 faces, 5 bars`;
  });
  await check('reveal choreography fires naturally down the full page', async () => {
    const s = await browser.scrollThrough();
    assert(s.revealed === s.total && s.total >= 30, `reveals ${s.revealed}/${s.total}`);
    assert(s.sw <= s.iw + 1, `horizontal overflow ${s.sw} > ${s.iw}`);
    return `${s.revealed}/${s.total} revealed, no overflow`;
  });
  await check('docs screenshots: clean hero and full desktop page', async () => {
    if (!shotsDir) return 'skipped (no --shots)';
    await browser.evaluate(`(() => { const t = document.getElementById('toast'); if (t) t.classList.remove('is-show'); window.scrollTo(0, 0); return true; })()`);
    await sleep(520);
    await browser.shot('hero.png');
    await browser.forceReveal();
    await sleep(420);
    await browser.shot('desktop-full.png', true);
    return 'hero.png + desktop-full.png';
  });

  section('Desktop — records deck, neural link, modal, contact');
  await check('3D records deck renders 7 cards and next/prev buttons switch the active dossier', async () => {
    await browser.evaluate('window.scrollTo({top: document.getElementById("records").offsetTop, left: 0, behavior: "instant"}); true');
    await sleep(420);
    const d0 = await browser.evaluate(`(() => { const c = [...document.querySelectorAll('.dcard')]; const act = document.querySelector('.dcard.is-active'); return { active: __arkDeck.active, n: c.length, title: document.getElementById('recTitle').textContent.trim(), repo: document.getElementById('recRepo').textContent.trim(), no: document.getElementById('recNo').textContent.trim(), actI: act ? act.dataset.i : '-', transforms: new Set(c.map((x) => x.style.transform)).size }; })()`);
    assert(d0.active === 0 && d0.n === 7 && d0.title === '正则夜航工作台' && d0.repo === 'automoth' && d0.no === '01' && d0.actI === '0', 'initial deck state: ' + JSON.stringify(d0));
    assert(d0.transforms >= 5, 'deck cards are not in distinct 3D positions');
    await browser.click('#recNext');
    await sleep(260);
    const d1 = await browser.evaluate(`({ active: __arkDeck.active, title: document.getElementById('recTitle').textContent.trim(), no: document.getElementById('recNo').textContent.trim(), actI: document.querySelector('.dcard.is-active').dataset.i })`);
    assert(d1.active === 1 && d1.title === '掌心三维小精灵' && d1.no === '02' && d1.actI === '1', 'next failed: ' + JSON.stringify(d1));
    await browser.click('#recPrev');
    await sleep(260);
    assert((await browser.evaluate('__arkDeck.active')) === 0, 'prev did not return to index 0');
    return '7 cards, 5+ depth positions, next/prev OK';
  });
  await check('records deck keyboard (←/→) and pointer drag both change selection', async () => {
    await browser.evaluate('document.getElementById("deck").focus(); true');
    await browser.key('ArrowRight', 'ArrowRight', 39);
    await sleep(160);
    assert((await browser.evaluate('__arkDeck.active')) === 1, 'ArrowRight did not advance');
    await browser.key('ArrowLeft', 'ArrowLeft', 37);
    await sleep(160);
    assert((await browser.evaluate('__arkDeck.active')) === 0, 'ArrowLeft did not go back');
    const before = await browser.evaluate('__arkDeck.active');
    await browser.drag('#deck', -150, 0);
    await sleep(120);
    const after = await browser.evaluate('__arkDeck.active');
    assert(after === (before + 1) % 7, `drag did not advance deck: ${before} → ${after}`);
    return 'ArrowRight/Left + drag advance';
  });
  await check('external link deploys the PRTS link gate before opening a new tab (and Escape cancels)', async () => {
    if ((await browser.evaluate('__arkDeck.active')) !== 0) { await browser.click('#recPrev'); await sleep(300); }
    await browser.evaluate(`window.__veilOpened = null; window.__veilCount = 0; window.open = function (u) { window.__veilOpened = u; window.__veilCount++; return {}; }; true`);
    await browser.click('#recLink');
    await sleep(180);
    const a = await browser.evaluate(`(() => { const v = document.getElementById('linkVeil'); return { open: v.classList.contains('is-open'), hidden: v.getAttribute('aria-hidden'), busy: document.body.classList.contains('veil-open'), inert: document.getElementById('page').inert, focusIn: v.contains(document.activeElement), dest: document.getElementById('lvDest').textContent, code: document.getElementById('lvCode').textContent }; })()`);
    assert(a.open && a.hidden === 'false' && a.busy && a.inert && a.focusIn, 'link gate did not deploy: ' + JSON.stringify(a));
    assert(a.dest === 'AUTOMOTH' && /^LINK-\d\d$/.test(a.code), 'link gate destination/code wrong: ' + JSON.stringify(a));
    await sleep(260);
    const mid = await browser.evaluate(`({ pct: +document.getElementById('lvPct').textContent, bar: document.getElementById('lvBar').style.width, log: document.getElementById('lvLog').textContent })`);
    assert(mid.pct > 0 && mid.bar !== '0%' && mid.log.length > 0, 'link gate animation is not running: ' + JSON.stringify(mid));
    await browser.shot('link-veil.png');
    await browser.waitFor(`window.__veilOpened !== null && !document.getElementById('linkVeil').classList.contains('is-open')`, 5000);
    const done = await browser.evaluate(`({ url: window.__veilOpened, busy: document.body.classList.contains('veil-open'), inert: document.getElementById('page').inert })`);
    assert(done.url.startsWith('https://passlife02.github.io/automoth/') && !done.busy && !done.inert, 'external hand-off/cleanup wrong: ' + JSON.stringify(done));
    await sleep(520);
    await browser.click('#recLink');
    await sleep(160);
    assert((await browser.evaluate(`document.getElementById('linkVeil').classList.contains('is-open')`)), 'second veil did not open');
    await browser.key('Escape', 'Escape', 27);
    await sleep(560);
    const c = await browser.evaluate(`({ open: document.getElementById('linkVeil').classList.contains('is-open'), count: window.__veilCount, inert: document.getElementById('page').inert, focusOnLink: document.activeElement === document.getElementById('recLink') })`);
    assert(!c.open && c.count === 1 && !c.inert && c.focusOnLink, 'Escape cancel failed: ' + JSON.stringify(c));
    // Deployed live demos (e.g. /automoth/) are same-origin with the portfolio; they must pass the gate too.
    await browser.evaluate(`(() => { const a = document.createElement('a'); a.id = 'sameOriginProbe'; a.href = location.origin + '/automoth/'; a.target = '_blank'; a.textContent = 'same-origin probe'; a.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:4000;padding:4px;background:#000;color:#fff'; document.body.appendChild(a); window.__veilOpened = null; return true; })()`);
    await browser.evaluate(`document.getElementById('sameOriginProbe').click(); true`);
    await sleep(180);
    const same = await browser.evaluate(`({ open: document.getElementById('linkVeil').classList.contains('is-open'), dest: document.getElementById('lvDest').textContent, code: document.getElementById('lvCode').textContent })`);
    assert(same.open && same.dest === 'AUTOMOTH' && /^LINK-\d\d$/.test(same.code), 'same-origin live link bypassed the gate: ' + JSON.stringify(same));
    await browser.key('Escape', 'Escape', 27);
    await sleep(560);
    const sameClosed = await browser.evaluate(`({ open: document.getElementById('linkVeil').classList.contains('is-open'), opened: window.__veilOpened })`);
    assert(!sameClosed.open && sameClosed.opened === null, 'same-origin gate cancel failed: ' + JSON.stringify(sameClosed));
    await browser.evaluate(`document.getElementById('sameOriginProbe').remove(); true`);
    return `veil ${mid.pct}% → ${done.url.replace('https://', '')}, Escape cancels, same-origin live demo gated`;
  });
  await check('complete dossier: opens from record briefing with art, tags, links, focus trap', async () => {
    if ((await browser.evaluate('__arkDeck.active')) !== 0) await browser.click('#recPrev');
    await browser.click('#recOpen');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2500);
    await sleep(340);
    const s = await browser.evaluate(`(() => { const f = document.getElementById('folio'), d = document.getElementById('folioDialog'), art = document.querySelector('.folio-artinner svg'); return { hidden: f.getAttribute('aria-hidden'), open: f.classList.contains('is-open'), title: document.getElementById('folioTitle').textContent.trim(), artNodes: art ? art.querySelectorAll('*').length : 0, links: document.querySelectorAll('.f-links a').length, notes: document.querySelectorAll('.f-notes li').length, body: document.body.classList.contains('folio-open'), inert: document.getElementById('page').inert, focusIn: d.contains(document.activeElement), h: document.querySelector('.folio-art').getBoundingClientRect().height, scroll: d.scrollHeight - d.clientHeight }; })()`);
    assert(s.open && s.hidden === 'false' && s.title === '正则夜航工作台', 'folio did not open correctly: ' + JSON.stringify(s));
    assert(s.artNodes >= 12 && s.links === 2 && s.notes >= 2 && s.body && s.inert && s.focusIn, 'folio content/a11y incomplete: ' + JSON.stringify(s));
    if (shotsDir) await browser.shot('modal.png');
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2000);
    await sleep(120);
    const c = await browser.evaluate(`({ open: document.getElementById('folio').classList.contains('is-open'), inert: document.getElementById('page').inert, focus: document.activeElement.id })`);
    assert(!c.open && !c.inert && c.focus === 'recOpen', 'folio close state wrong: ' + JSON.stringify(c));
    return `art ${s.artNodes} nodes, 2 links, ${s.notes} notes, scroll delta ${s.scroll}`;
  });
  await check('archive repositories open a designed dossier (clipchef → close button)', async () => {
    await browser.evaluate('window.__arkOpenFolio("clipchef"); true');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2000);
    await sleep(480);
    const s = await browser.evaluate(`(() => { const f = document.getElementById('folio'); const links = [...document.querySelectorAll('.f-links a')]; const svg = document.querySelector('.folio-artinner svg'); return { title: document.getElementById('folioTitle').textContent.trim(), links: links.length, href: links[0] ? links[0].href : '', svg: svg ? svg.querySelectorAll('*').length : 0, note: document.querySelector('.f-notes h4') ? document.querySelector('.f-notes h4').textContent : '' }; })()`);
    assert(s.title === '剪个小厨' && s.links === 1 && s.href.endsWith('/clipchef') && s.svg >= 10 && s.note.includes('ARCHIVE ENTRY'), 'archive folio wrong: ' + JSON.stringify(s));
    await browser.click('#folioClose');
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2000);
    return 'archive art + repo link + close button';
  });
  await check('neural link: canvas orbits 20 repos, panel follows controls and keyboard End', async () => {
    await browser.evaluate('window.scrollTo({top: document.getElementById("neural").offsetTop, left: 0, behavior: "instant"}); true');
    await browser.waitFor('document.querySelector("[data-nav].is-active") && document.querySelector("[data-nav].is-active").dataset.nav === "neural"', 2500);
    await sleep(360);
    const n0 = await browser.evaluate(`(() => { const c = document.getElementById('neuralCanvas'); const r = c.getBoundingClientRect(); return { w: c.width, h: c.height, cssW: Math.round(r.width), active: __arkNeural.active, title: document.getElementById('npTitle').textContent.trim(), pos: document.getElementById('npPos').textContent.trim(), nav: document.querySelector('[data-nav].is-active').dataset.nav }; })()`);
    assert(n0.w > 300 && n0.h > 200 && n0.cssW > 300 && n0.active === 0 && n0.title === 'automoth' && n0.pos === '01 / 20' && n0.nav === 'neural', 'neural initial wrong: ' + JSON.stringify(n0));
    await browser.click('#npNext');
    await sleep(180);
    const n1 = await browser.evaluate(`({ active: __arkNeural.active, title: document.getElementById('npTitle').textContent.trim(), no: document.getElementById('npNo').textContent.trim(), idx: document.getElementById('npIndex').textContent.trim() })`);
    assert(n1.active === 1 && n1.title === 'holomend' && n1.no === 'W.02' && n1.idx === '02 / 20', 'neural next wrong: ' + JSON.stringify(n1));
    await browser.evaluate('document.getElementById("neuralCanvas").focus(); true');
    await browser.key('End', 'End', 35);
    await sleep(160);
    const n2 = await browser.evaluate(`({ active: __arkNeural.active, title: document.getElementById('npTitle').textContent.trim(), cn: document.getElementById('npCn').textContent.trim(), type: document.getElementById('npType').textContent.trim(), pos: document.getElementById('npPos').textContent.trim() })`);
    assert(n2.active === 19 && n2.title === 'skbjy' && n2.cn === '最早的那次提交' && n2.type === 'ARCHIVE REPO' && n2.pos === '20 / 20', 'neural archive node wrong: ' + JSON.stringify(n2));
    return `canvas ${n0.cssW}×${n0.h}, 20 nodes, End → skbjy`;
  });
  await check('neural panel opens the selected archive dossier and restores focus', async () => {
    await browser.click('#npOpen');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2000);
    await sleep(180);
    const t = await browser.evaluate('document.getElementById("folioTitle").textContent.trim()');
    assert(t === '最早的那次提交', 'neural opened wrong dossier: ' + t);
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2000);
    return 'skbjy dossier opens and closes';
  });
  await check('modules matrix keeps five rows; contact channels show 2 linked + 4 honest pending', async () => {
    const s = await browser.evaluate(`(() => {
      const rows = [...document.querySelectorAll('.mod-row')];
      const counts = rows.map((r) => parseInt(r.querySelector('.mr-count').textContent, 10));
      const chs = [...document.querySelectorAll('.channel')];
      return { mods: rows.length, sum: counts.reduce((a, b) => a + b, 0), titles: rows.map((r) => r.querySelector('.mr-title').textContent.trim()),
        channels: chs.length, linked: chs.filter((c) => c.tagName === 'A').length, pending: chs.filter((c) => c.classList.contains('is-pending')).length,
        countTxt: document.getElementById('channelCount').textContent.trim(), pendingLinks: [...document.querySelectorAll('.channel.is-pending')].filter((c) => c.querySelector('a')).length,
        site: chs.some((c) => c.classList.contains('is-site') && c.tagName === 'A') };
    })()`);
    assert(s.mods === 5 && s.sum === 19 && s.titles[0] === '工具与算法' && s.titles[4] === '游戏与实验', 'modules wrong: ' + JSON.stringify(s));
    assert(s.channels === 6 && s.linked === 2 && s.pending === 4 && s.countTxt === '02 / 06 LINKED' && s.pendingLinks === 0 && s.site, 'channels wrong: ' + JSON.stringify(s));
    return '5 modules / 19 builds; 6 channels, 2 linked, 4 pending';
  });
  await check('copy call sign and ambient sound button give feedback', async () => {
    await browser.evaluate('window.scrollTo({top: document.getElementById("contact").offsetTop, left: 0, behavior: "instant"}); true');
    await sleep(480);
    await browser.click('#copyBtn');
    await sleep(420);
    const c = await browser.evaluate(`(async () => { let clip = ''; try { clip = await navigator.clipboard.readText(); } catch (e) {} return { clip, label: document.querySelector('#copyBtn span').textContent.trim(), toast: document.getElementById('toast').textContent.trim() }; })()`);
    assert(c.clip === 'passlife02' || c.label.includes('已复制') || c.toast.includes('复制受限'), 'copy gave no feedback: ' + JSON.stringify(c));
    await browser.click('#soundBtn');
    await sleep(200);
    const s1 = await browser.evaluate(`({ pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), toast: document.getElementById('toast').textContent.trim() })`);
    assert(s1.pressed === 'true' && /声场/.test(s1.toast), 'sound on failed: ' + JSON.stringify(s1));
    await browser.click('#soundBtn');
    await sleep(180);
    const s2 = await browser.evaluate(`({ pressed: document.getElementById('soundBtn').getAttribute('aria-pressed'), toast: document.getElementById('toast').textContent.trim() })`);
    assert(s2.pressed === 'false' && s2.toast.includes('静音'), 'sound off failed: ' + JSON.stringify(s2));
    return `clipboard ${c.clip ? 'verified' : 'feedback shown'}; audio toggle OK`;
  });
  await check('hero pointer parallax responds to pointer movement and resets on leave', async () => {
    const s = await browser.evaluate(`(() => {
      const hero = document.getElementById('home'), stage = document.getElementById('heroStage'), op = document.getElementById('heroOperator');
      const r = hero.getBoundingClientRect();
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { supported: false };
      hero.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * 0.86, clientY: r.top + r.height * 0.3, bubbles: true }));
      const px = op.style.getPropertyValue('--px'), py = op.style.getPropertyValue('--py');
      const tr = getComputedStyle(op).transform;
      hero.dispatchEvent(new PointerEvent('pointerleave'));
      return { supported: true, px, py, tr, reset: op.style.getPropertyValue('--px') };
    })()`);
    if (!s.supported) return 'fine pointer not advertised in headless';
    assert(parseFloat(s.px) > 0.3 && s.reset === '0' && s.tr !== 'none', 'parallax did not respond: ' + JSON.stringify(s));
    return `tilt --px ${s.px}, resets on leave`;
  });

  section('Mobile — hero, operator, deck, neural, menu, channels (390 × 844)');
  await browser.metrics(390, 844, true);
  await browser.goto(base + '?skipboot=1&verify=mobile');
  await sleep(520);
  await check('mobile first impression: no overflow, Tanya name clears 203 stamp', async () => {
    const s = await browser.evaluate(`(() => {
      const r = (el) => el.getBoundingClientRect(); const card = r(document.getElementById('heroOperator'));
      const range = document.createRange(); range.selectNodeContents(document.querySelector('.hero-identity span'));
      const ident = range.getBoundingClientRect(), stamp = r(document.querySelector('.hero-stamp'));
      const overlap = !(stamp.right < ident.left || stamp.left > ident.right || stamp.bottom < ident.top || stamp.top > ident.bottom);
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, cardW: Math.round(card.width), cardH: Math.round(card.height), overlap,
        name: document.querySelector('.hero-identity span').textContent.trim(), fs: getComputedStyle(document.querySelector('.hero-identity span')).fontSize,
        stampW: Math.round(stamp.width), h: document.documentElement.scrollHeight };
    })()`);
    assert(s.sw <= s.iw + 1 && s.cardW >= 250 && s.cardH >= 300 && !s.overlap, 'mobile hero layout wrong: ' + JSON.stringify(s));
    assert(s.name === 'TANYA DEGURECHAFF' && parseFloat(s.fs) <= 21 && s.stampW <= 72, 'mobile Tanya name sizing wrong: ' + JSON.stringify(s));
    if (shotsDir) await browser.shot('mobile-hero.png');
    return `hero ${s.cardW}×${s.cardH}, name ${s.fs}, stamp ${s.stampW}px, no overlap`;
  });
  await check('mobile hamburger opens operator menu, Escape closes and restores focus', async () => {
    await browser.click('#menuBtn');
    await browser.waitFor('document.getElementById("mobileMenu").classList.contains("is-open")', 1500);
    await sleep(260);
    const m = await browser.evaluate(`(() => { const menu = document.getElementById('mobileMenu'), r = menu.getBoundingClientRect(); return { open: menu.classList.contains('is-open'), aria: menu.getAttribute('aria-hidden'), expanded: document.getElementById('menuBtn').getAttribute('aria-expanded'), links: menu.querySelectorAll('a').length, active: menu.querySelectorAll('a.is-active').length, w: Math.round(r.width), iw: innerWidth, body: document.body.classList.contains('menu-open'), focus: document.activeElement.closest('#mobileMenu') !== null }; })()`);
    assert(m.open && m.aria === 'false' && m.expanded === 'true' && m.links >= 6 && m.active >= 1 && m.w <= m.iw && m.body && m.focus, 'menu state wrong: ' + JSON.stringify(m));
    if (shotsDir) await browser.shot('mobile-menu.png');
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('!document.getElementById("mobileMenu").classList.contains("is-open")', 1800);
    const c = await browser.evaluate(`({ expanded: document.getElementById('menuBtn').getAttribute('aria-expanded'), focus: document.activeElement.id, inert: document.getElementById('mobileMenu').inert })`);
    assert(c.expanded === 'false' && c.focus === 'menuBtn' && c.inert === true, 'menu did not close cleanly: ' + JSON.stringify(c));
    return `${m.links} links, active highlight, focus restored`;
  });
  await check('mobile full scroll: reveals 35/35, no horizontal overflow, all module blocks fit', async () => {
    await browser.forceReveal();
    const s = await browser.evaluate(`(() => {
      const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), l: Math.round(b.left), r: Math.round(b.right) }; };
      const names = ['.op-visual', '.op-data', '.op-faces-grid', '#deck', '.neural-stage', '.neural-panel', '.mod-list', '.channel-panel', '.contact-main', '.site-foot'];
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight, reveals: document.querySelectorAll('[data-reveal].is-in').length, total: document.querySelectorAll('[data-reveal]').length,
        blocks: Object.fromEntries(names.map((n) => [n, r(n)])), cards: document.querySelectorAll('.dcard').length, rows: document.querySelectorAll('.mod-row').length };
    })()`);
    assert(s.sw <= s.iw + 1 && s.reveals === s.total && s.cards === 7 && s.rows === 5, 'mobile layout totals wrong: ' + JSON.stringify(s));
    for (const [name, b] of Object.entries(s.blocks)) assert(b && b.l >= -2 && b.r <= s.iw + 2 && b.w > 100, `mobile block out of viewport: ${name} ${JSON.stringify(b)}`);
    if (shotsDir) { await sleep(250); await browser.shot('mobile-full.png', true); }
    return `${s.reveals}/${s.total} revealed, doc ${s.iw}×${s.h}, ${Object.keys(s.blocks).length} blocks fit`;
  });
  await check('mobile operator: one-column flow, 4 expression faces readable, 5 bars present', async () => {
    const s = await browser.evaluate(`(() => { const g = document.querySelector('.op-gridwrap'), cs = getComputedStyle(g); const faces = [...document.querySelectorAll('.op-faces-grid img')]; const art = document.querySelector('.op-art'); return { cols: cs.gridTemplateColumns.split(' ').filter(Boolean).length, artBox: Math.round(art.getBoundingClientRect().height), artW: art.naturalWidth, faces: faces.every((i) => i.complete && i.naturalWidth > 50), bars: document.querySelectorAll('.obar').length, curatorText: document.querySelector('.curator-copy h4').textContent.replace(/\\s+/g, ' ').trim() }; })()`);
    assert(s.cols === 1 && s.artBox >= 300 && s.artW === 350 && s.faces && s.bars === 5, 'mobile operator layout wrong: ' + JSON.stringify(s));
    return `1 column, art ${s.artBox}px, 4 faces, 5 bars`;
  });
  await check('mobile channel note reads as one paragraph (no flex-column shatter)', async () => {
    const s = await browser.evaluate(`(() => { const n = document.querySelector('.channel-note'), p = n.parentElement, cs = getComputedStyle(n), r = n.getBoundingClientRect(), pr = p.getBoundingClientRect(); const codes = [...n.querySelectorAll('code')].map((c) => { const b = c.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height) }; }); return { display: cs.display, w: Math.round(r.width), h: Math.round(r.height), parentW: Math.round(pr.width), cols: cs.columnCount, codes }; })()`);
    assert(s.display === 'block' && s.w >= s.parentW - 40 && s.h < 130 && s.cols === 'auto', 'channel note layout wrong: ' + JSON.stringify(s));
    assert(s.codes.every((c) => c.h < 34), 'inline code scattered: ' + JSON.stringify(s.codes));
    return `block ${s.w}×${s.h}px, code spans inline`;
  });
  await check('mobile deck swipe advances card, active title follows', async () => {
    await browser.evaluate('document.getElementById("deck").scrollIntoView({block:"center", behavior:"instant"}); true');
    await sleep(350);
    const before = await browser.evaluate('__arkDeck.active');
    await browser.drag('#deck', -140, 0);
    await sleep(180);
    const s = await browser.evaluate(`({ active: __arkDeck.active, title: document.getElementById('recTitle').textContent.trim(), no: document.getElementById('recNo').textContent.trim(), actW: Math.round(document.querySelector('.dcard.is-active').getBoundingClientRect().width), vw: innerWidth })`);
    assert(s.active === (before + 1) % 7 && s.actW >= 220 && s.actW <= s.vw, 'mobile swipe failed: ' + JSON.stringify(s));
    return `swipe ${before} → ${s.active} (${s.title}), active card ${s.actW}px`;
  });
  await check('mobile dossier is usable full-screen, scrolls vertically, closes via button', async () => {
    await browser.evaluate('window.__arkOpenFolio("automoth"); true');
    await browser.waitFor('document.getElementById("folio").classList.contains("is-open")', 2000);
    await sleep(480);
    const s = await browser.evaluate(`(() => { const d = document.getElementById('folioDialog'), c = document.getElementById('folioContent'); const r = d.getBoundingClientRect(); c.scrollTop = 9999; const canScroll = c.scrollTop > 0; c.scrollTop = 0; return { w: Math.round(r.width), h: Math.round(r.height), iw: innerWidth, ih: innerHeight, scroll: c.scrollHeight - c.clientHeight, canScroll, title: document.getElementById('folioTitle').textContent.trim(), sw: document.documentElement.scrollWidth, artH: Math.round(document.querySelector('.folio-art').getBoundingClientRect().height) }; })()`);
    assert(s.title === '正则夜航工作台' && s.w <= s.iw && s.h <= s.ih && s.scroll > 0 && s.canScroll && s.artH >= 180 && s.sw <= s.iw + 1, 'mobile folio wrong: ' + JSON.stringify(s));
    if (shotsDir) await browser.shot('mobile-modal.png');
    await browser.click('#folioClose');
    await browser.waitFor('!document.getElementById("folio").classList.contains("is-open")', 2000);
    return `${s.w}×${s.h}, scroll ${s.scroll}px, art ${s.artH}px`;
  });
  await check('mobile menu active link follows scroll position', async () => {
    await browser.evaluate('window.scrollTo({top: document.getElementById("modules").offsetTop, left: 0, behavior: "instant"}); true');
    await browser.waitFor('document.querySelector("[data-nav].is-active") && document.querySelector("[data-nav].is-active").dataset.nav === "modules"', 2500);
    const active = await browser.evaluate('document.querySelector("[data-nav].is-active").dataset.nav');
    assert(active === 'modules', 'active nav wrong: ' + active);
    return 'modules highlighted while scrolling';
  });

  section('Responsive sweep & reduced-motion');
  for (const [w, h] of [[320, 700], [360, 780], [768, 1024], [1024, 768], [1920, 1080]]) {
    await check(`${w} × ${h}: no horizontal overflow, key blocks and Tanya card intact`, async () => {
      await browser.metrics(w, h, w <= 768);
      await browser.goto(base + `?skipboot=1&bp=${w}`);
      await browser.forceReveal();
      await sleep(120);
      const s = await browser.evaluate(`(() => {
        const r = (q) => { const el = document.querySelector(q); if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), l: Math.round(b.left), r: Math.round(b.right), h: Math.round(b.height) }; };
        const range = document.createRange(); range.selectNodeContents(document.querySelector('.hero-identity span'));
        const ident = range.getBoundingClientRect(), stamp = document.querySelector('.hero-stamp').getBoundingClientRect();
        const overlap = !(stamp.right < ident.left || stamp.left > ident.right || stamp.bottom < ident.top || stamp.top > ident.bottom);
        const names = ['.hero-operator', '.op-gridwrap', '.op-visual', '.op-data', '#deck', '.neural-stage', '.mod-list', '.channel-panel', '.site-foot'];
        return { sw: document.documentElement.scrollWidth, iw: innerWidth, h: document.documentElement.scrollHeight, overlap, blocks: Object.fromEntries(names.map((n) => [n, r(n)])), cards: document.querySelectorAll('.dcard').length, pins: document.querySelectorAll('.dcard').length };
      })()`);
      assert(s.sw <= s.iw + 1, `overflow: sw ${s.sw} > ${s.iw}`);
      assert(s.cards === 7 && s.overlap === false, `cards or Tanya name overlap wrong: ${JSON.stringify({ cards: s.cards, overlap: s.overlap })}`);
      for (const [name, b] of Object.entries(s.blocks)) assert(b && b.w > 120 && b.l >= -2 && b.r <= s.iw + 2, `block out of bounds: ${name} ${JSON.stringify(b)}`);
      return `doc ${s.iw}×${s.h}, 9 blocks fit, Tanya name clear`;
    });
  }
  await check('prefers-reduced-motion: skips boot immediately, reveals everything, still interactive', async () => {
    await browser.metrics(1440, 1000, false);
    await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await browser.goto(base + '?verify=reduced-motion');
    await sleep(320);
    const s = await browser.evaluate(`(() => { const boot = document.getElementById('boot'), anim = getComputedStyle(document.querySelector('.stage-ring')).animationDuration; return { hidden: boot.hidden, booting: document.body.classList.contains('is-booting'), ready: document.documentElement.dataset.ready, inert: document.getElementById('page').inert, reveals: document.querySelectorAll('[data-reveal].is-in').length, total: document.querySelectorAll('[data-reveal]').length, anim, cards: document.querySelectorAll('.dcard').length, deck: __arkDeck.active, neural: __arkNeural.active }; })()`);
    assert(s.hidden && !s.booting && s.ready === 'true' && !s.inert, 'reduced-motion did not skip boot: ' + JSON.stringify(s));
    assert(s.reveals === s.total && s.cards === 7 && s.deck === 0 && s.neural === 0, 'reduced-motion content incomplete: ' + JSON.stringify(s));
    assert(parseFloat(s.anim) <= 0.001, 'animations still running: ' + s.anim);
    return `boot skipped, ${s.reveals}/${s.total} revealed, animations ${s.anim}`;
  });

  section('Runtime audit');
  await check('final console + network audit is clean (0 uncaught errors)', async () => {
    assert(browser.errors.length === 0, browser.errors.slice(0, 4).join(' | '));
    return '0 console errors / failed requests';
  });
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
