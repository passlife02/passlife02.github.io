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

/* v10 LAB / FIELD INDEX checks. Prepended by shared dependency-free CDP helpers. */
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
const pageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife-v10-'));
async function fresh(query, opts = {}) {
  const w = opts.width || 1440, h = opts.height || 1000;
  await browser.metrics(w, h, false);
  browser.errors = [];
  await browser.navigate(base + (query || '?skipboot=1'));
  await browser.ready();
  await browser.waitFor('window.__lab && window.__lab.state.entered', 9000);
  await sleep(160);
}
async function shot(name) { await browser.shot(name); }
try {
  section('Static contract / source');
  await check('required v10 files exist and legacy runtime is unreferenced', async () => {
    for (const f of ['index.html', 'assets/css/lab.css', 'assets/css/art-lab.css', 'assets/js/lab.js', 'assets/js/art.js', 'assets/js/content.js', 'assets/fonts/fonts.css', 'assets/img/wechat-qr.png', 'assets/img/favicon.svg', 'assets/audio/juggernaut-scott-buckley.ogg']) assert(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);
    const html = read('index.html');
    for (const old of ['assets/css/ark.css', 'assets/css/requiem.css', 'assets/css/stage.css', 'assets/css/frame.css', 'assets/js/ark.js', 'assets/js/requiem.js', 'assets/js/stage.js', 'assets/js/frame.js', 'operator-full.webp', 'expression-sheet.webp']) assert(!html.includes(old), 'legacy runtime referenced: ' + old);
    assert(!/TANYA|DEGURECHaff|干员终端|DEPLOYING LINK|FEUERWERK|FIELD FRAME|odFrame|odStage/i.test(html), 'retired visual copy still in index');
    const ext = [...html.matchAll(/<(?:script|img|source|audio|iframe)\b[^>]*\bsrc=["'](https?:)?\/\/|<link\b[^>]*\brel=["'](?:stylesheet|preload|preconnect|dns-prefetch)["'][^>]*\bhref=["'](https?:)?\/\//gi)].map(m => m[0]);
    assert(ext.length === 0, 'external subresource in HTML: ' + ext.join(' | '));
    return 'new lab runtime only';
  });
  await check('6/6 contact channels are linked including Bilibili UID 411035677', async () => {
    const data = read('assets/js/content.js');
    includes(data, 'https://space.bilibili.com/411035677', 'Bilibili URL');
    includes(data, 'UID 411035677', 'Bilibili label');
    assert(!/bilibili[\s\S]{0,200}status:\s*['"]pending['"]/.test(data), 'Bilibili still pending');
    assert(read('index.html').includes('6 个频道全部在线'), 'contact note not 6 online');
    return 'current data';
  });
  await check('v10 scripts parse and budgets hold', async () => {
    assert(spawnSync(process.execPath, ['--check', path.join(ROOT, 'assets/js/lab.js')]).status === 0, 'lab.js syntax error');
    assert(fs.statSync(path.join(ROOT, 'assets/css/lab.css')).size < 80000, 'lab.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/lab.js')).size < 52000, 'lab.js unexpectedly large');
    return (fs.statSync(path.join(ROOT, 'assets/css/lab.css')).size / 1024).toFixed(1) + 'KB css / ' + (fs.statSync(path.join(ROOT, 'assets/js/lab.js')).size / 1024).toFixed(1) + 'KB js';
  });

  // launch Chrome
  const port = await freePort();
  profileDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'passlife-v10-chrome-'));
  chromeProc = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + port, '--user-data-dir=' + profileDir, 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 90 && !targets; i++) { try { const r = await fetch('http://127.0.0.1:' + port + '/json/list'); if (r.ok) targets = await r.json(); } catch {} if (!targets) await sleep(150); }
  assert(targets && targets.length, 'Chrome did not start'); const target = targets.find(t => t.type === 'page') || targets[0];
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  browser = new Browser(ws);
  for (const d of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await browser.send(d);

  section('Opening gate & motion');
  await check('preloader unlock → trusted ENTER click → music plays and page enters', async () => {
    await browser.metrics(1440, 1000, false); browser.errors = [];
    await browser.navigate(base + '?verify=gate');
    await browser.ready();
    await browser.waitFor('window.__lab && window.__lab.state.ready === true', 9000);
    const before = await browser.evaluate('({ loading: document.body.classList.contains("is-loading"), inert: document.getElementById("page").inert, disabled: document.getElementById("preEnter").disabled, pct: document.getElementById("prePct").textContent, state: document.getElementById("preState").textContent.trim(), audioPaused: document.getElementById("bgm").paused })');
    assert(before.loading && before.inert, 'page must be inert behind gate'); assert(before.disabled === false, 'ENTER stayed disabled after ready'); assert(before.pct === '100', 'progress should reach 100'); includes(before.state, 'READY', 'pre state'); assert(before.audioPaused, 'audio should wait for a gesture');
    await browser.shot('preloader.png');
    await browser.click('#preEnter');
    await browser.waitFor('document.body.classList.contains("entered") && getComputedStyle(document.getElementById("preload")).display === "none"', 4000);
    await browser.waitFor('document.getElementById("bgm") && !document.getElementById("bgm").paused && document.getElementById("bgm").currentTime > 0.15', 3000);
    const after = await browser.evaluate('({ inert: document.getElementById("page").inert, opacity: getComputedStyle(document.getElementById("page")).opacity, audio: document.getElementById("bgm").paused, sound: document.getElementById("soundBtn").getAttribute("aria-pressed"), cls: document.getElementById("soundBtn").className })');
    assert(!after.inert && after.opacity === '1' && !after.audio && after.sound === 'true' && after.cls.includes('is-on'), 'entry/audio state mismatch: ' + JSON.stringify(after));
    await browser.click('#soundBtn'); await browser.waitFor('document.getElementById("bgm").paused', 2000);
    equal(await browser.evaluate('document.getElementById("soundBtn").getAttribute("aria-pressed")'), 'false', 'sound off');
    await browser.click('#soundBtn'); await browser.waitFor('!document.getElementById("bgm").paused', 2000);
    equal(await browser.evaluate('document.getElementById("soundBtn").getAttribute("aria-pressed")'), 'true', 'sound on');
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '100% ready · trusted click · audio ' + (await browser.evaluate('Math.round(document.getElementById("bgm").duration)')) + 's';
  });

  section('Desktop hero / gallery');
  await check('desktop hero, SVG art, data and typography', async () => {
    await fresh('?skipboot=1&verify=desktop');
    const c = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)]; const R=el=>{const r=el.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}; return { sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth, sh:document.documentElement.scrollHeight, workCards:qa('.work-card').length, filters:qa('.wf-btn').length, archive:qa('.arc-item').length, caps:qa('.cap-card').length, chips:qa('.cap-chip').length, tiles:qa('.chan').length, dock:qa('#dock a').length, orbit:qa('.orbit-card').length, stats:qa('.hstat').length, statsText:q('#heroStats').innerText.replace(/\\s+/g,' '), fontSaira:document.fonts.check('800 80px Saira'), fontMono:document.fonts.check('500 12px "JetBrains Mono"'), fontNoto:document.fonts.check('900 40px "Noto Sans SC"'), hero:R(q('#home')), statsR:R(q('#heroStats')), orbitR:R(q('#orbitRing')), title:q('#heroTitle').innerText.replace(/\\s+/g,' '), lead:q('.hero-claim').innerText, old:/TANYA|DEGURECH|干员终端|DEPLOYING LINK|FEUERWERK|FIELD FRAME|odFrame|odStage/i.test(document.body.innerText), artSvg:qa('.work-art svg').length, nodeStyle:getComputedStyle(q('.work-art .as-meta')).fill, activeNav:q('#dock a.is-active')?.getAttribute('data-nav'), h1s:qa('h1').length, heroCanvasData:[...q('#heroCanvas').getContext('2d').getImageData(0,0,1,1).data] }; })()`);
    equal(c.sw, c.cw, 'horizontal overflow'); assert(c.hero.h <= 1020 && c.hero.b <= 1020, 'hero should fit 1440×1000: ' + JSON.stringify(c.hero)); assert(c.statsR.b <= c.hero.b + 1 && c.statsR.t >= 0, 'hero stats outside hero'); assert(c.workCards === 7 && c.filters === 6 && c.archive === 13, 'gallery counts wrong'); assert(c.caps === 5 && c.chips === 19 && c.tiles === 5 && c.dock === 5 && c.orbit === 7 && c.stats === 4, 'component counts wrong'); assert(c.fontSaira && c.fontMono && c.fontNoto, 'webfont missing'); assert(!c.old, 'retired copy visible in DOM'); includes(c.lead, '能运行', 'claim'); includes(c.title, 'PASS', 'hero title'); includes(c.statsText, '20', 'stats'); assert(c.artSvg === 7, 'expected 7 SVG covers'); assert(c.nodeStyle === 'rgb(186, 194, 196)', 'art-lab.css typography not active: ' + c.nodeStyle); equal(c.h1s, 1, 'single h1'); equal(c.activeNav, 'home', 'dock home active');
    await browser.shot('hero.png');
    return c.workCards + ' works · ' + c.archive + ' archive · ' + c.caps + ' cap cards · fonts ok';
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
  await check('gallery filters, counts and folio', async () => {
    await fresh('?skipboot=1&verify=work');
    const res = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)], clear=s=>s.replace(/\\s+/g,' ').trim(); const out={}; for(const b of qa('.wf-btn')){ b.click(); out[b.innerText.replace(/\\d+/g,'').replace(/\\s+/g,' ').trim()]={vis:qa('.work-card').filter(c=>!c.hidden).length, count:clear(document.querySelector('#workCount').textContent)}; } qa('.wf-btn')[0].click(); return out; })()`);
    assert(res['全部']?.vis === 7 && res['工具']?.vis === 1 && res['视觉']?.vis === 2 && res['产品']?.vis === 2 && res['系统']?.vis === 1 && res['游戏']?.vis === 1, 'filter counts: ' + JSON.stringify(res));
    assert(res['工具'].count.includes('01 / 07'), 'count text not updated: ' + res['工具'].count);
    await browser.evaluate('document.getElementById("work").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200);
    await browser.shot('work.png');
    await browser.click('.work-card[data-id="automoth"]'); await browser.waitFor('document.getElementById("folio").open', 2000);
    const f = await browser.evaluate('({ title: document.getElementById("folioTitle").textContent, cn: document.getElementById("folioCn").textContent, notes: document.querySelectorAll("#folioNotes li, #folioNotes p").length, artSvg: !!document.querySelector("#folioArt svg"), buttons: [...document.querySelectorAll("#folioActions a")].map(a=>a.textContent.trim()) })');
    equal(f.title, 'automoth', 'folio title'); assert(f.cn.length > 2 && f.notes >= 2 && f.artSvg, 'folio content incomplete: ' + JSON.stringify(f));
    await browser.shot('folio.png');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('!document.getElementById("folio").open', 1500);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '6 filters → folio → Esc';
  });

  section('Art archive / original paintings');
  await check('art archive shows four clean original paintings and opens the full viewer', async () => {
    await fresh('?skipboot=1&verify=art');
    await browser.evaluate('document.getElementById("art").scrollIntoView({block:"start",behavior:"instant"}); true');
    await browser.waitFor('[...document.querySelectorAll("#artGrid img")].every(i => i.complete && i.naturalWidth > 0)', 8000);
    await browser.evaluate('Promise.all([...document.querySelectorAll("#artGrid img")].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())).then(() => true)');
    await sleep(180);
    const a = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)]; const cards=qa('.art-card'); return { cards:cards.length, imgs:cards.map(c=>{const i=c.querySelector('img'); const r=i.getBoundingClientRect(); return {nw:i.naturalWidth,nh:i.naturalHeight,w:Math.round(r.width),h:Math.round(r.height),fit:getComputedStyle(i).objectFit,alt:i.alt.length}; }), sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth, sectionH:Math.round(document.getElementById('art').getBoundingClientRect().height) }; })()`);
    assert(a.cards === 4 && a.imgs.every(i => i.nw === 1536 && i.nh === 1152 && i.w > 250 && i.h > 180 && i.fit === 'contain' && i.alt > 20), 'art cards wrong: ' + JSON.stringify(a));
    equal(a.sw, a.cw, 'art section horizontal overflow');
    await browser.shot('art.png');
    await browser.click('.art-card[data-art="0"]');
    await browser.waitFor('document.getElementById("artDialog").open', 1500);
    const v = await browser.evaluate(`(() => { const d=document.getElementById('artDialog'), i=document.getElementById('artImage'); const ir=i.getBoundingClientRect(), dr=d.getBoundingClientRect(); return { title:document.getElementById('artDialogTitle').textContent, count:document.getElementById('artCount').textContent, nw:i.naturalWidth, inView:ir.left>=dr.left-1 && ir.right<=dr.right+1 && ir.top>=dr.top-1 && ir.bottom<=dr.bottom+1, dialogIn:dr.left>=0 && dr.right<=innerWidth && dr.top>=0 && dr.bottom<=innerHeight, focus:document.activeElement.id, body:document.body.classList.contains('art-open'), top:document.elementFromPoint(Math.round((ir.left+ir.right)/2),Math.round((ir.top+ir.bottom)/2))?.id }; })()`);
    assert(v.title === '决战前夜' && v.count === '01 / 04' && v.nw === 1536 && v.inView && v.dialogIn, 'art viewer layout mismatch: ' + JSON.stringify(v)); equal(v.focus, 'artClose', 'art viewer focus'); assert(v.body, 'art viewer scroll lock class missing'); equal(v.top, 'artImage', 'artwork is covered inside viewer');
    await browser.shot('art-viewer.png');
    await browser.click('#artNext'); await sleep(160);
    assert(await browser.evaluate('document.getElementById("artDialogTitle").textContent') === '狂犬检录', 'art viewer next failed'); equal(await browser.evaluate('document.getElementById("artCount").textContent'), '02 / 04', 'art count');
    await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(160);
    assert(await browser.evaluate('document.getElementById("artDialogTitle").textContent') === '王都上空', 'art viewer arrow key failed');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('!document.getElementById("artDialog").open && !document.body.classList.contains("art-open") && document.activeElement.classList.contains("art-card")', 2000);
    const after = await browser.evaluate('({ body:document.body.classList.contains("art-open"), focus:document.activeElement.className })'); assert(!after.body && after.focus.includes('art-card'), 'art viewer close/restore failed: ' + JSON.stringify(after));
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '4 × 1536×1152 · clean lightbox · next/arrow/Esc';
  });

  section('Atlas / capabilities / contact');
  await check('atlas is live, filterable and related chips work', async () => {
    await fresh('?skipboot=1&verify=atlas');
    await browser.evaluate('document.getElementById("atlas").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(700);
    const a0 = await browser.evaluate(`(() => { const c=document.getElementById('atlasCanvas'); const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for(let i=3;i<d.length;i+=160) if(d[i]>8)n++; return { painted:n, title:document.getElementById('atlasTitle2').textContent, pos:document.getElementById('atlasPos').textContent, rel:document.querySelectorAll('#atlasRelated .ap-rel').length, filters:document.querySelectorAll('.af-btn').length }; })()`);
    assert(a0.painted > 120, 'atlas canvas appears blank: ' + a0.painted); equal(a0.title, 'automoth', 'initial atlas'); includes(a0.pos, '01 / 20', 'atlas pos'); assert(a0.rel >= 2 && a0.filters === 3, 'atlas side panel incomplete: ' + JSON.stringify(a0));
    await browser.shot('atlas.png');
    await browser.click('#atlasNext'); await sleep(220); equal(await browser.evaluate('document.getElementById("atlasTitle2").textContent'), 'holomend', 'atlas next');
    await browser.click('#atlasPrev'); await sleep(220); equal(await browser.evaluate('document.getElementById("atlasTitle2").textContent'), 'automoth', 'atlas prev');
    await browser.click('#atlasRelated .ap-rel'); await sleep(180); const relTitle = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); assert(relTitle !== 'automoth', 'related chip did not switch project');
    await browser.evaluate('document.querySelectorAll(".af-btn")[2].click(); true'); await sleep(200); const arch = await browser.evaluate('({ active: document.querySelector(".af-btn.is-active").textContent, no: document.getElementById("atlasNo").textContent })'); assert(arch.active.includes('其他') && /^A\./.test(arch.no), 'archive filter failed: ' + JSON.stringify(arch));
    await browser.evaluate('document.querySelectorAll(".af-btn")[0].click(); document.getElementById("atlasCanvas").focus(); true'); await sleep(150);
    const beforeKey = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(180); const afterKey = await browser.evaluate('document.getElementById("atlasTitle2").textContent'); assert(beforeKey !== afterKey, 'atlas arrow key did not move');
    await browser.key('Enter', 'Enter', 13); await browser.waitFor('document.getElementById("folio").open', 1800); await browser.click('#folioClose'); await browser.waitFor('!document.getElementById("folio").open', 1500);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return 'canvas painted · next/prev · related · filter · keyboard';
  });
  await check('capability bento renders 5 counts, 19 real chats and opens dossiers', async () => {
    await fresh('?skipboot=1&verify=cap');
    await browser.evaluate('document.getElementById("capabilities").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200);
    await browser.shot('capabilities.png');
    const cap = await browser.evaluate(`(() => ({ cards:[...document.querySelectorAll('.cap-card')].map(c=>({count:c.querySelector('.cap-count').textContent, title:c.querySelector('.cap-title').textContent, chips:c.querySelectorAll('.cap-chip').length, bg:getComputedStyle(c).backgroundColor})), chips:document.querySelectorAll('.cap-chip').length, total:document.querySelector('.cap-total b')?.textContent }))()`);
    assert(cap.cards.length === 5 && cap.chips === 19 && cap.total === '19', 'capability structure wrong: ' + JSON.stringify(cap)); assert(cap.cards.map(c => c.count).join(',') === '05,04,03,05,02', 'capability counts wrong'); assert(new Set(cap.cards.map(c => c.bg)).size === 5, 'expected five distinct bento colours');
    await browser.click('.cap-chip[data-open="mythlings"]'); await browser.waitFor('document.getElementById("folio").open', 1900); equal(await browser.evaluate('document.getElementById("folioTitle").textContent'), 'mythlings', 'cap chip folio'); await browser.click('#folioClose'); await browser.waitFor('!document.getElementById("folio").open', 1500);
    return '05/04/03/05/02 · 19 builds';
  });
  await check('contact tiles, Bilibili link, QR dialog and copy toast', async () => {
    await fresh('?skipboot=1&verify=contact');
    await browser.evaluate('document.getElementById("contact").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(200);
    await browser.shot('contact.png');
    const c = await browser.evaluate(`(() => ({ tiles:[...document.querySelectorAll('#channelTiles .chan')].map(x=>({tag:x.tagName, href:x.getAttribute('href')||'', text:x.innerText.replace(/\\s+/g,' ').trim()})), note:document.querySelector('.contact-note').innerText.replace(/\\s+/g,' '), lead:document.querySelector('.contact-lead').getBoundingClientRect().height, leadOpacity:getComputedStyle(document.querySelector('.contact-lead')).opacity }))()`);
    assert(c.tiles.length === 5, 'tiles != 5'); assert(c.tiles.some(t => t.tag === 'A' && t.href === 'https://space.bilibili.com/411035677' && t.text.includes('411035677')), 'Bilibili tile missing/incorrect'); assert(c.tiles.some(t => t.href.includes('wpa.qq.com')), 'QQ link missing'); assert(c.tiles.some(t => t.href.includes('douyin.com')), 'Douyin link missing'); assert(c.note.includes('6 个频道全部在线'), 'note mismatch'); assert(c.lead > 280 && c.leadOpacity === '1', 'contact lead not visible');
    await browser.click('[data-wechat]'); await browser.waitFor('document.getElementById("qrDialog").open', 1500);
    const qr = await browser.evaluate('({ open: document.getElementById("qrDialog").open, w: document.querySelector("#qrDialog img").naturalWidth, text: document.getElementById("qrDialog").innerText.replace(/\\s+/g," ") })'); assert(qr.open && qr.w > 0 && qr.text.includes('YF13282189190'), 'QR dialog failed: ' + JSON.stringify(qr)); await browser.click('#qrClose'); await browser.waitFor('!document.getElementById("qrDialog").open', 1400);
    await browser.click('[data-copy]'); await sleep(250); const toast = await browser.evaluate('({ text: document.getElementById("toast").textContent.trim(), on: document.getElementById("toast").classList.contains("is-on") })'); assert(toast.text.length > 0, 'copy toast is empty');
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return '5 tiles + site · QR · copy feedback';
  });

  section('Responsive & runtime');
  await check('1366 / 1024 / 768 / 390 / 320 / 1920 layouts have no horizontal overflow', async () => {
    await fresh('?skipboot=1&verify=responsive');
    const sizes = [[1920, 1080], [1366, 768], [1024, 768], [768, 1024], [390, 844], [320, 700]];
    const summary = [];
    for (const [w, h] of sizes) {
      await browser.metrics(w, h, false); await sleep(220);
      const r = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), R=el=>{const r=el.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}}; const dock=R(q('#dock')); const lead=q('.contact-lead').getBoundingClientRect(); return { vw:innerWidth, sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, heroH:R(q('#home')).h, claim:R(q('.hero-claim')), dock, dockOk:dock.l>=0&&dock.r<=innerWidth, cardCount:document.querySelectorAll('.work-card').length, statsVisible:getComputedStyle(q('#heroStats')).opacity, contactLead:Math.round(lead.height*10)/10, contactOpacity:getComputedStyle(q('.contact-lead')).opacity, h2s:[...document.querySelectorAll('.sec-head h2')].map(h=>R(h).h), focusable:!!q('#heroOrbit').getAttribute('tabindex') }; })()`);
      assert(r.sw === r.cw && r.sw <= w, w + ' overflow: scroll ' + r.sw + ' vs ' + r.cw); assert(r.dockOk, w + ' dock outside viewport'); assert(r.cardCount === 7 && r.statsVisible === '1' && r.contactOpacity === '1' && r.contactLead > 150, w + ' content hidden'); assert(r.focusable, 'orbit stage missing tabindex');
      if (w === 390) { await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(160); await browser.shot('mobile-hero.png'); await browser.evaluate('document.getElementById("work").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(160); await browser.shot('mobile-work.png'); await browser.evaluate('document.getElementById("art").scrollIntoView({block:"start",behavior:"instant"}); true'); await browser.waitFor('[...document.querySelectorAll("#artGrid img")].every(i => i.complete && i.naturalWidth > 0)', 6000); await browser.evaluate('Promise.all([...document.querySelectorAll("#artGrid img")].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())).then(() => true)'); await sleep(180); await browser.shot('mobile-art.png'); await browser.evaluate('document.getElementById("contact").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(160); await browser.shot('mobile-contact.png'); await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(120); }
      if (w === 320) { assert(r.claim.h < 46, '320 claim wraps unexpectedly: ' + JSON.stringify(r.claim)); await browser.evaluate('window.scrollTo({top:0,behavior:"instant"}); true'); await sleep(120); await browser.shot('mobile-320.png'); }
      if (w === 768) { await browser.evaluate('document.getElementById("atlas").scrollIntoView({block:"start",behavior:"instant"}); true'); await sleep(300); await browser.shot('mobile-atlas.png'); }
      summary.push(w + ':' + r.sw + '/' + r.cw);
    }
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return summary.join(' ');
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
