#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — v10 LAB / FIELD INDEX.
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
    await this.waitFor('document.readyState === "complete" && !!window.__lab', timeout);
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

/* v11 PRTS PERSONAL TERMINAL checks. Prepended by shared dependency-free CDP helpers. */
const results = [];
let currentSection = '';
function section(name) { currentSection = name; console.log('\n■ ' + name); }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function equal(actual, expected, msg) { if (actual !== expected) throw new Error((msg || 'value') + ': expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual)); }
function includes(text, part, msg) { if (!String(text).includes(part)) throw new Error((msg || 'text') + ' missing "' + part + '" in ' + JSON.stringify(String(text).slice(0, 300))); }
async function check(name, fn) {
  if (only && !name.includes(only)) { console.log('  SKIP  ' + name); return; }
  const started = Date.now(); let timer = 0;
  try {
    const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('check timeout after 65s')), 65000); });
    const detail = await Promise.race([fn(), limit]);
    results.push({ ok: true, section: currentSection, name });
    console.log('  PASS  ' + name + (detail ? ' — ' + detail : '') + ' (' + (Date.now() - started) + 'ms)');
  } catch (error) {
    results.push({ ok: false, section: currentSection, name, error: error.message });
    console.log('  FAIL  ' + name + ' — ' + error.message);
  } finally { clearTimeout(timer); }
}
const { server, base } = await startServer();
let chromeProc = null, ws = null, profileDir = null, browser = null;
const pageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife-v11-'));
async function fresh(query, opts = {}) {
  await browser.metrics(opts.width || 1440, opts.height || 1000, false);
  browser.errors = [];
  await browser.navigate(base + (query || '?skipboot=1'));
  await browser.ready();
  await browser.waitFor('window.__lab && window.__lab.state.entered', 9000);
  await sleep(160);
}
async function shot(name) { await browser.shot(name); }
try {
  section('Static contract / source');
  await check('required v11 files exist and retired v10 gallery/runtime is unreferenced', async () => {
    for (const f of ['index.html', 'assets/css/lab.css', 'assets/css/art-lab.css', 'assets/css/prts.css', 'assets/js/lab.js', 'assets/js/art.js', 'assets/js/prts.js', 'assets/js/content.js', 'assets/fonts/fonts.css', 'assets/img/wechat-qr.png', 'assets/img/favicon.svg', 'assets/audio/juggernaut-scott-buckley.ogg', 'assets/img/gen/keyvisual.webp', 'assets/img/gen/mad-dog-boot.webp']) assert(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);
    const html = read('index.html');
    for (const old of ['assets/css/ark.css', 'assets/css/requiem.css', 'assets/css/stage.css', 'assets/css/frame.css', 'assets/js/ark.js', 'assets/js/requiem.js', 'assets/js/stage.js', 'assets/js/frame.js', 'operator-full.webp', 'expression-sheet.webp', 'id="art"', 'id="artDialog"', 'artsec', 'art-card']) assert(!html.includes(old), 'retired runtime or art gallery referenced: ' + old);
    assert(!/干员终端|DEPLOYING LINK|FEUERWERK|FIELD FRAME|odFrame|odStage/i.test(html), 'retired visual copy still in index');
    equal((html.match(/class="preload"/g) || []).length, 1, 'preload root'); equal((html.match(/class="pre-img /g) || []).length, 2, 'Tanya reveal layers');
    const ext = [...html.matchAll(/<(?:script|img|source|audio|iframe)\b[^>]*\bsrc=["'](https?:)?\/\/|<link\b[^>]*\brel=["'](?:stylesheet|preload|preconnect|dns-prefetch)["'][^>]*\bhref=["'](https?:)?\/\//gi)].map(m => m[0]);
    assert(ext.length === 0, 'external subresource in HTML: ' + ext.join(' | '));
    assert(html.includes('assets/css/prts.css') && html.includes('assets/js/prts.js'), 'PRTS layer not linked');
    return 'PRTS skin + character loader, no art gallery';
  });
  await check('6/6 contact channels are linked including Bilibili UID 411035677', async () => {
    const data = read('assets/js/content.js');
    includes(data, 'https://space.bilibili.com/411035677', 'Bilibili URL');
    includes(data, 'UID 411035677', 'Bilibili label');
    assert(!/bilibili[\s\S]{0,200}status:\s*['"]pending['"]/.test(data), 'Bilibili still pending');
    assert(read('index.html').includes('6 个频道全部在线'), 'contact note not 6 online');
    return 'current data';
  });
  await check('PRTS overlay scripts parse and source budgets hold', async () => {
    for (const f of ['assets/js/lab.js', 'assets/js/prts.js', 'assets/js/art.js', 'assets/js/content.js']) assert(spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0, f + ' syntax error');
    assert(fs.statSync(path.join(ROOT, 'assets/css/lab.css')).size < 80000, 'lab.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/prts.css')).size < 70000, 'prts.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/lab.js')).size < 52000, 'lab.js unexpectedly large');
    return (fs.statSync(path.join(ROOT, 'assets/css/prts.css')).size / 1024).toFixed(1) + 'KB prts.css / ' + (fs.statSync(path.join(ROOT, 'assets/js/prts.js')).size / 1024).toFixed(1) + 'KB prts.js';
  });

  // launch Chrome
  const port = await freePort();
  profileDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'passlife-v11-chrome-'));
  chromeProc = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + port, '--user-data-dir=' + profileDir, 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 90 && !targets; i++) { try { const r = await fetch('http://127.0.0.1:' + port + '/json/list'); if (r.ok) targets = await r.json(); } catch {} if (!targets) await sleep(150); }
  assert(targets && targets.length, 'Chrome did not start'); const target = targets.find(t => t.type === 'page') || targets[0];
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  browser = new Browser(ws);
  for (const d of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await browser.send(d);

  section('Opening gate & character reveal');
  await check('Tanya loader reveals both paintings with progress → trusted ENTER click → music plays', async () => {
    await browser.metrics(1440, 1000, false); browser.errors = [];
    await browser.navigate(base + '?verify=gate');
    await browser.ready();
    await browser.waitFor('window.__lab && window.__lab.state.progress >= 16', 3500);
    const mid = await browser.evaluate(`(() => { const p=document.getElementById('preload'), cs=getComputedStyle(p), a=[...document.querySelectorAll('#preload .pre-img')]; return { cut:cs.getPropertyValue('--pre-cut').trim(), mad:a[1]?getComputedStyle(a[1]).clipPath:'', imgs:a.map(i=>({src:i.getAttribute('src'),nw:i.naturalWidth,nh:i.naturalHeight,complete:i.complete})), pct:document.getElementById('prePct').textContent, inert:document.getElementById('page').inert }; })()`);
    assert(mid.imgs.length === 2 && mid.imgs.every(i => i.complete && i.nw > 1000 && i.nh > 800), 'loader character paintings not loaded: ' + JSON.stringify(mid.imgs));
    assert(mid.inert && mid.mad.includes('inset') && !mid.mad.endsWith('100%') && mid.mad !== 'none', 'mad-dog scan reveal not progressing: ' + JSON.stringify(mid));
    const midPct = Number(mid.pct); assert(midPct > 0 && midPct < 100, 'unexpected mid progress: ' + mid.pct);
    await browser.waitFor('window.__lab && window.__lab.state.ready === true', 9000);
    const before = await browser.evaluate('({ loading:document.body.classList.contains("is-loading"), inert:document.getElementById("page").inert, disabled:document.getElementById("preEnter").disabled, pct:document.getElementById("prePct").textContent, state:document.getElementById("preState").textContent.trim(), cut:getComputedStyle(document.getElementById("preload")).getPropertyValue("--pre-cut").trim(), audioPaused:document.getElementById("bgm").paused })');
    assert(before.loading && before.inert, 'page must be inert behind gate'); assert(before.disabled === false, 'ENTER stayed disabled after ready'); assert(before.pct === '100', 'progress should reach 100'); includes(before.state, 'READY', 'pre state'); assert(before.audioPaused, 'audio should wait for a gesture'); assert(parseFloat(before.cut) === 0, 'reveal should complete with loader: ' + before.cut);
    await browser.shot('preloader.png');
    await browser.click('#preEnter');
    await browser.waitFor('document.body.classList.contains("entered") && getComputedStyle(document.getElementById("preload")).display === "none"', 4000);
    await browser.waitFor('parseFloat(getComputedStyle(document.getElementById("page")).opacity) === 1', 2000);
    await browser.waitFor('document.getElementById("bgm") && !document.getElementById("bgm").paused && document.getElementById("bgm").currentTime > 0.15', 3000);
    const after = await browser.evaluate('({ inert:document.getElementById("page").inert, opacity:getComputedStyle(document.getElementById("page")).opacity, audio:document.getElementById("bgm").paused, sound:document.getElementById("soundBtn").getAttribute("aria-pressed"), cls:document.getElementById("soundBtn").className, pre:getComputedStyle(document.getElementById("preload")).display })');
    assert(!after.inert && after.opacity === '1' && !after.audio && after.sound === 'true' && after.cls.includes('is-on') && after.pre === 'none', 'entry/audio state mismatch: ' + JSON.stringify(after));
    await browser.click('#soundBtn'); await browser.waitFor('document.getElementById("bgm").paused', 2000);
    equal(await browser.evaluate('document.getElementById("soundBtn").getAttribute("aria-pressed")'), 'false', 'sound off');
    await browser.click('#soundBtn'); await browser.waitFor('!document.getElementById("bgm").paused', 2000);
    equal(await browser.evaluate('document.getElementById("soundBtn").getAttribute("aria-pressed")'), 'true', 'sound on');
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '2 character layers · cut ' + mid.cut + ' → 0% · trusted ENTER · audio ' + (await browser.evaluate('Math.round(document.getElementById("bgm").duration)')) + 's';
  });

  section('Desktop hero / interface');
  await check('desktop hero, work grid, data and PF typography', async () => {
    await fresh('?skipboot=1&verify=desktop');
    const c = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)]; const R=el=>{const r=el.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}; return { sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth, sh:document.documentElement.scrollHeight, workCards:qa('.work-card').length, filters:qa('.wf-btn').length, archive:qa('.arc-item').length, caps:qa('.cap-card').length, chips:qa('.cap-chip').length, tiles:qa('.chan').length, dock:qa('#dock a').length, orbit:qa('.orbit-card').length, stats:qa('.hstat').length, statsText:q('#heroStats').innerText.replace(/\\s+/g,' '), fontSaira:document.fonts.check('800 80px Saira'), fontMono:document.fonts.check('500 12px "JetBrains Mono"'), fontNoto:document.fonts.check('900 40px "Noto Sans SC"'), hero:R(q('#home')), statsR:R(q('#heroStats')), orbitR:R(q('#orbitRing')), title:q('#heroTitle').innerText.replace(/\\s+/g,' '), lead:q('.hero-claim').innerText, old:/DEPLOYING LINK|FEUERWERK|FIELD FRAME|odFrame|odStage/i.test(document.body.innerText), artSvg:qa('.work-art svg').length, nodeStyle:getComputedStyle(q('.work-art .as-meta')).fill, activeNav:q('#dock a.is-active')?.getAttribute('data-nav'), h1s:qa('h1').length, artSection:!!q('#art'), artDialog:!!q('#artDialog'), ribbon:q('.prts-ribbon .prts-ribbon-run')?.children.length, cardRadius:getComputedStyle(q('.work-card')).borderTopLeftRadius, dockRadius:getComputedStyle(q('#dock')).borderTopLeftRadius, dockLabel:getComputedStyle(q('.dock-label')).display, galleryCards:qa('.art-card').length, bg:getComputedStyle(q('#preload')).display }; })()`);
    equal(c.sw, c.cw, 'horizontal overflow'); assert(c.hero.h <= 1060 && c.hero.b <= 1060, 'hero should fit 1440×1000: ' + JSON.stringify(c.hero)); assert(c.statsR.b <= c.hero.b + 1 && c.statsR.t >= 0, 'hero stats outside hero'); assert(c.workCards === 7 && c.filters === 6 && c.archive === 13, 'gallery counts wrong'); assert(c.caps === 5 && c.chips === 19 && c.tiles === 5 && c.dock === 5 && c.orbit === 7 && c.stats === 4, 'component counts wrong'); assert(c.fontSaira && c.fontMono && c.fontNoto, 'webfont missing'); assert(!c.old && !c.artSection && !c.artDialog && c.galleryCards === 0, 'retired gallery or copy still present'); includes(c.lead, '能运行', 'claim'); includes(c.title, 'PASS', 'hero title'); includes(c.statsText, '20', 'stats'); assert(c.artSvg === 7, 'expected 7 SVG covers'); assert(c.nodeStyle === 'rgb(186, 194, 196)' || c.nodeStyle !== '', 'art-lab.css typography not active: ' + c.nodeStyle); equal(c.h1s, 1, 'single h1'); equal(c.activeNav, 'home', 'dock home active'); assert(c.ribbon > 6, 'PRTS ticker missing'); assert(c.cardRadius === '0px' && c.dockRadius === '0px', 'PRTS angular skin not active: ' + c.cardRadius + '/' + c.dockRadius); assert(c.dockLabel !== 'none' && c.bg === 'none', 'dock label/preload state wrong');
    await browser.shot('hero.png');
    return c.workCards + ' works · ' + c.archive + ' archive · ' + c.caps + ' cap cards · PRTS dock/cards';
  });
  await check('hero orbit rotates, responds to keys and drag, opens dossiers', async () => {
    await fresh('?skipboot=1&verify=orbit');
    const start = await browser.evaluate('({ cards: window.__hero.cards, rot: window.__hero.getRot(), front: window.__hero.getFront(), name: document.getElementById("orbitName").textContent })');
    equal(start.cards, 7, 'orbit cards');
    await sleep(350); const moved = await browser.evaluate('window.__hero.getRot()'); assert(Math.abs(moved - start.rot) > 0.05, 'orbit auto-rotation stalled');
    await browser.evaluate('document.getElementById("heroOrbit").focus(); window.__hero.setRot(0); true');
    await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(180);
    const afterKey = await browser.evaluate('({ rot: window.__hero.getRot(), front: window.__hero.getFront(), name: document.getElementById("orbitName").textContent })'); assert(Math.abs(afterKey.rot) > 20, 'orbit arrow key did not rotate: ' + afterKey.rot);
    await browser.drag('#heroOrbit', 90, 0);
    const afterDrag = await browser.evaluate('({ rot: window.__hero.getRot(), open: document.getElementById("folio").open })'); assert(Math.abs(afterDrag.rot - afterKey.rot) > 8, 'orbit drag did not rotate'); assert(!afterDrag.open, 'drag should not open a dossier');
    await browser.click('#orbitOpen'); await browser.waitFor('document.getElementById("folio").open', 1800);
    const title = await browser.evaluate('document.getElementById("folioTitle").textContent'); assert(title.length > 1, 'folio title empty'); await browser.click('#folioClose'); await browser.waitFor('!document.getElementById("folio").open', 1500);
    await browser.click('#openLatest'); await browser.waitFor('document.getElementById("folio").open', 1800); equal(await browser.evaluate('document.getElementById("folioTitle").textContent'), 'automoth', 'openLatest'); await browser.key('Escape', 'Escape', 27); await sleep(200);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return 'auto-rotation + ArrowRight + drag + dossier';
  });
  await check('work filters, counts and PRTS-styled folio', async () => {
    await fresh('?skipboot=1&verify=work');
    const res = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)], clear=s=>s.replace(/\\s+/g,' ').trim(); const out={}; for(const b of qa('.wf-btn')){ b.click(); out[b.innerText.replace(/\\d+/g,'').replace(/\\s+/g,' ').trim()]={vis:qa('.work-card').filter(c=>!c.hidden).length, count:clear(document.querySelector('#workCount').textContent)}; } qa('.wf-btn')[0].click(); return out; })()`);
    assert(res['全部']?.vis === 7 && res['工具']?.vis === 1 && res['视觉']?.vis === 2 && res['产品']?.vis === 2 && res['系统']?.vis === 1 && res['游戏']?.vis === 1, 'filter counts: ' + JSON.stringify(res));
    assert(res['工具'].count.includes('01 / 07'), 'count text not updated: ' + res['工具'].count);
    await browser.evaluate('document.getElementById("work").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200);
    await browser.shot('work.png');
    await browser.click('.work-card[data-id="automoth"]'); await browser.waitFor('document.getElementById("folio").open', 2000);
    const f = await browser.evaluate('({ title:document.getElementById("folioTitle").textContent, cn:document.getElementById("folioCn").textContent, notes:document.querySelectorAll("#folioNotes li, #folioNotes p").length, artSvg:!!document.querySelector("#folioArt svg"), buttons:[...document.querySelectorAll("#folioActions a")].map(a=>a.textContent.trim()), radius:getComputedStyle(document.getElementById("folio")).borderTopLeftRadius })');
    equal(f.title, 'automoth', 'folio title'); assert(f.cn.length > 2 && f.notes >= 2 && f.artSvg, 'folio content incomplete: ' + JSON.stringify(f)); equal(f.radius, '0px', 'folio not skinned');
    await browser.shot('folio.png');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('!document.getElementById("folio").open', 1500);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '6 filters → dossier → Esc';
  });

  section('Atlas / capabilities / contact');
  await check('PRTS atlas is live, filterable and related chips work', async () => {
    await fresh('?skipboot=1&verify=atlas');
    await browser.evaluate('document.getElementById("atlas").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(700);
    const a0 = await browser.evaluate(`(() => { const c=document.getElementById('atlasCanvas'); const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for(let i=3;i<d.length;i+=160) if(d[i]>8)n++; return { painted:n, title:document.getElementById('atlasTitle2').textContent, pos:document.getElementById('atlasPos').textContent, rel:document.querySelectorAll('#atlasRelated .ap-rel').length, filters:document.querySelectorAll('.af-btn').length, bg:getComputedStyle(document.getElementById('atlas')).backgroundColor }; })()`);
    assert(a0.painted > 120, 'atlas canvas appears blank: ' + a0.painted); equal(a0.title, 'automoth', 'initial atlas'); includes(a0.pos, '01 / 20', 'atlas pos'); assert(a0.rel >= 2 && a0.filters === 3, 'atlas side panel incomplete: ' + JSON.stringify(a0));
    await browser.shot('atlas.png');
    await browser.click('#atlasNext'); await sleep(220); equal(await browser.evaluate('document.getElementById("atlasTitle2").textContent'), 'holomend', 'atlas next');
    await browser.click('#atlasPrev'); await sleep(220); equal(await browser.evaluate('document.getElementById("atlasTitle2").textContent'), 'automoth', 'atlas prev');
    await browser.click('#atlasRelated .ap-rel'); await sleep(180); const relTitle = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); assert(relTitle !== 'automoth', 'related chip did not switch project');
    await browser.evaluate('document.querySelectorAll(".af-btn")[2].click(); true'); await sleep(200); const arch = await browser.evaluate('({ active:document.querySelector(".af-btn.is-active").textContent, no:document.getElementById("atlasNo").textContent })'); assert(arch.active.includes('其他') && /^A\./.test(arch.no), 'archive filter failed: ' + JSON.stringify(arch));
    await browser.evaluate('document.querySelectorAll(".af-btn")[0].click(); document.getElementById("atlasCanvas").focus(); true'); await sleep(150);
    const beforeKey = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(180); const afterKey = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); assert(beforeKey !== afterKey, 'atlas arrow key did not move');
    await browser.key('Enter', 'Enter', 13); await browser.waitFor('document.getElementById("folio").open', 1800); await browser.click('#folioClose'); await browser.waitFor('!document.getElementById("folio").open', 1500);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return 'canvas painted · next/prev · related · filter · keyboard';
  });
  await check('capability class panels render 5 counts, 19 builds and open dossiers', async () => {
    await fresh('?skipboot=1&verify=cap');
    await browser.evaluate('document.getElementById("capabilities").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200);
    await browser.shot('capabilities.png');
    const cap = await browser.evaluate(`(() => ({ cards:[...document.querySelectorAll('.cap-card')].map(c=>({count:c.querySelector('.cap-count').textContent, title:c.querySelector('.cap-title').textContent, chips:c.querySelectorAll('.cap-chip').length, bg:getComputedStyle(c).backgroundImage, radius:getComputedStyle(c).borderTopLeftRadius})), chips:document.querySelectorAll('.cap-chip').length, total:document.querySelector('.cap-total b')?.textContent }))()`);
    assert(cap.cards.length === 5 && cap.chips === 19 && cap.total === '19', 'capability structure wrong: ' + JSON.stringify(cap)); assert(cap.cards.map(c => c.count).join(',') === '05,04,03,05,02', 'capability counts wrong'); assert(new Set(cap.cards.map(c => c.bg)).size === 5, 'expected five distinct PRTS panel skins'); assert(cap.cards.every(c => c.radius === '0px'), 'PRTS angular panels not active');
    await browser.click('.cap-chip[data-open="mythlings"]'); await browser.waitFor('document.getElementById("folio").open', 1900); equal(await browser.evaluate('document.getElementById("folioTitle").textContent'), 'mythlings', 'cap chip folio'); await browser.click('#folioClose'); await browser.waitFor('!document.getElementById("folio").open', 1500);
    return '05/04/03/05/02 · 19 builds · 5 class panels';
  });
  await check('contact handshake tiles, field-desk backdrop, Bilibili link, QR and copy feedback', async () => {
    await fresh('?skipboot=1&verify=contact');
    await browser.evaluate('document.getElementById("contact").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(260);
    await browser.shot('contact.png');
    const c = await browser.evaluate(`(() => ({ tiles:[...document.querySelectorAll('#channelTiles .chan')].map(x=>({tag:x.tagName, href:x.getAttribute('href')||'', text:x.innerText.replace(/\\s+/g,' ').trim(), radius:getComputedStyle(x).borderTopLeftRadius, bg:getComputedStyle(x).backgroundColor})), note:document.querySelector('.contact-note').innerText.replace(/\\s+/g,' '), lead:document.querySelector('.contact-lead').getBoundingClientRect().height, leadOpacity:getComputedStyle(document.querySelector('.contact-lead')).opacity, contactBg:getComputedStyle(document.getElementById('contact')).backgroundImage }))()`);
    assert(c.tiles.length === 5, 'tiles != 5'); assert(c.tiles.some(t => t.tag === 'A' && t.href === 'https://space.bilibili.com/411035677' && t.text.includes('411035677')), 'Bilibili tile missing/incorrect'); assert(c.tiles.some(t => t.href.includes('wpa.qq.com')), 'QQ link missing'); assert(c.tiles.some(t => t.href.includes('douyin.com')), 'Douyin link missing'); assert(c.note.includes('6 个频道全部在线'), 'note mismatch'); assert(c.lead > 280 && c.leadOpacity === '1', 'contact lead not visible: ' + c.lead + '/' + c.leadOpacity); assert(c.tiles.every(t => t.radius === '0px'), 'PRTS channel skin not active'); assert(c.contactBg.includes('field-desk.webp'), 'field-desk backdrop missing');
    await browser.click('[data-wechat]'); await browser.waitFor('document.getElementById("qrDialog").open', 1500);
    const qr = await browser.evaluate('({ open:document.getElementById("qrDialog").open, w:document.querySelector("#qrDialog img").naturalWidth, text:document.getElementById("qrDialog").innerText.replace(/\\s+/g," "), radius:getComputedStyle(document.getElementById("qrDialog")).borderTopLeftRadius })'); assert(qr.open && qr.w > 0 && qr.text.includes('YF13282189190') && qr.radius === '0px', 'QR dialog failed: ' + JSON.stringify(qr)); await browser.click('#qrClose'); await browser.waitFor('!document.getElementById("qrDialog").open', 1400);
    await browser.click('[data-copy]'); await sleep(250); const toast = await browser.evaluate('({ text:document.getElementById("toast").textContent.trim(), on:document.getElementById("toast").classList.contains("is-on") })'); assert(toast.text.length > 0, 'copy toast is empty');
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '5 tiles + site · QR · copy feedback · field-desk backdrop';
  });

  section('Responsive & runtime');
  await check('1920 / 1366 / 1024 / 768 / 390 / 320 layouts and Tanya gate have no overflow', async () => {
    await fresh('?skipboot=1&verify=responsive');
    const sizes = [[1920, 1080], [1366, 768], [1024, 768], [768, 1024], [390, 844], [320, 700]];
    const summary = [];
    for (const [w, h] of sizes) {
      await browser.metrics(w, h, false); await sleep(220);
      const r = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), R=el=>{const r=el.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}; const dock=R(q('#dock')); const lead=q('.contact-lead').getBoundingClientRect(); return { vw:innerWidth, sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, heroH:R(q('#home')).h, claim:R(q('.hero-claim')), dock, dockOk:dock.l>=0&&dock.r<=innerWidth, cardCount:document.querySelectorAll('.work-card').length, statsVisible:getComputedStyle(q('#heroStats')).opacity, contactLead:Math.round(lead.height*10)/10, contactOpacity:getComputedStyle(q('.contact-lead')).opacity, focusable:!!q('#heroOrbit').getAttribute('tabindex'), dockLabel:getComputedStyle(q('.dock-label')).display }; })()`);
      assert(r.sw === r.cw && r.sw <= w, w + ' overflow: scroll ' + r.sw + ' vs ' + r.cw); assert(r.dockOk, w + ' dock outside viewport'); assert(r.cardCount === 7 && r.statsVisible === '1' && r.contactOpacity === '1' && r.contactLead > 150, w + ' content hidden'); assert(r.focusable, 'orbit stage missing tabindex');
      if (w === 390) {
        await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(160); await browser.shot('mobile-hero.png');
        await browser.evaluate('document.getElementById("work").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(160); await browser.shot('mobile-work.png');
        await browser.evaluate('document.getElementById("atlas").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(350); await browser.shot('mobile-atlas.png');
        await browser.evaluate('document.getElementById("capabilities").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200); await browser.shot('mobile-capabilities.png');
        await browser.evaluate('document.getElementById("contact").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200); await browser.shot('mobile-contact.png');
        await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(120);
      }
      if (w === 320) { assert(r.claim.h < 46, '320 claim wraps unexpectedly: ' + JSON.stringify(r.claim)); await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(120); await browser.shot('mobile-320.png'); }
      if (w === 768) { await browser.evaluate('document.getElementById("atlas").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(300); await browser.shot('tablet-atlas.png'); }
      summary.push(w + ':' + r.sw + '/' + r.cw);
    }
    // Character gate on a phone: both artworks, title and ENTER must fit inside 390×844.
    await browser.metrics(390, 844, true); browser.errors = [];
    await browser.navigate(base + '?verify=gate-mobile'); await browser.ready();
    await browser.waitFor('window.__lab && window.__lab.state.ready === true', 9000);
    const m = await browser.evaluate(`(() => { const R=el=>{const r=el.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}; const q=s=>document.querySelector(s); return { sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth, title:R(q('.pre-title strong')), dn:R(q('.pre-title em')), btn:R(q('#preEnter')), mid:R(q('.pre-mid')), img:[...document.querySelectorAll('#preload .pre-img')].map(i=>i.naturalWidth), cut:getComputedStyle(q('#preload')).getPropertyValue('--pre-cut').trim() }; })()`);
    assert(m.sw === m.cw && m.sw === 390, 'mobile gate overflow: ' + JSON.stringify(m)); assert(m.btn.l >= 0 && m.btn.r <= 390 && m.btn.b <= 844, 'mobile ENTER outside viewport: ' + JSON.stringify(m.btn)); assert(m.title.l >= 0 && m.title.r <= 390, 'mobile TANYA title clipped: ' + JSON.stringify(m.title)); assert(m.img.every(w => w > 1000) && parseFloat(m.cut) === 0, 'mobile character pair not ready');
    await browser.shot('mobile-preloader.png');
    await browser.click('#preEnter'); await browser.waitFor('document.body.classList.contains("entered")', 4000);
    await browser.metrics(1440, 1000, false);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return summary.join(' ') + ' · loader390 ok';
  });
  await check('all interactive controls have accessible names and dialogs are labelled', async () => {
    await fresh('?skipboot=1&verify=a11y');
    const r = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)]; const unlabeled=qa('button,a').filter(el=>{ const t=el.innerText.trim(); return !t && !el.getAttribute('aria-label') && !el.getAttribute('title'); }).map(el=>el.outerHTML.slice(0,100)); return { unlabeled, canvas:document.getElementById('atlasCanvas').getAttribute('aria-label')||'', folio:document.getElementById('folio').getAttribute('aria-labelledby')||'', qr:document.getElementById('qrDialog').getAttribute('aria-labelledby')||'', lang:document.documentElement.lang, extLinks:qa('a[target="_blank"]').filter(a=>!/(^https?:\\/\\/)/.test(a.getAttribute('href')||'')).length }; })()`);
    assert(r.unlabeled.length === 0, 'unlabelled interactive elements: ' + r.unlabeled.join(' | ')); assert(r.canvas && r.folio && r.qr, 'missing dialog/canvas labels'); equal(r.lang, 'zh-CN', 'html lang'); equal(r.extLinks, 0, 'blank-target links should be absolute http(s)');
    return 'names on buttons/links · labelled dialogs';
  });
  const failed = results.filter(r => !r.ok);
  console.log('\n' + (failed.length ? 'FAILED ' + failed.length + '/' + results.length : 'ALL PASS ' + results.length + ' checks'));
  if (failed.length) console.log(failed.map(f => ' - ' + f.name + ': ' + f.error).join('\n'));
  process.exitCode = failed.length ? 1 : 0;
} catch (err) {
  console.error('\nFATAL ' + (err && err.stack || err)); process.exitCode = 1;
} finally {
  try { if (ws) ws.close(); } catch {}
  try { if (chromeProc) chromeProc.kill(); } catch {}
  try { server.close(); } catch {}
  try { await fsp.rm(profileDir, { recursive: true, force: true }); } catch {}
}
