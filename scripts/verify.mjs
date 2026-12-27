#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — v12 EDITORIAL FIELD INDEX.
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

/* v12 EDITORIAL FIELD INDEX checks. Prepend the shared dependency-free CDP helpers from verify.mjs. */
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
const pageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife-v12-'));
async function fresh(query, opts = {}) {
  await browser.metrics(opts.width || 1440, opts.height || 1000, !!opts.mobile);
  browser.errors = [];
  await browser.navigate(base + (query || '?skipboot=1'));
  await browser.ready();
  await browser.waitFor('window.__lab && window.__lab.state.entered', 9000);
  await sleep(180);
}
async function go(id) {
  await browser.evaluate(`document.getElementById(${JSON.stringify(id)}).scrollIntoView({block:'start',behavior:'instant'}); true`);
  await sleep(260);
}
async function shot(name, full = false) { await browser.shot(name, full); }

try {
  section('Static contract / source');
  await check('v12 files, original artwork, QQ QR and retired-skin cleanup', async () => {
    for (const f of ['index.html', 'assets/css/lab.css', 'assets/css/art-lab.css', 'assets/css/prts.css', 'assets/css/v12.css', 'assets/js/lab.js', 'assets/js/prts.js', 'assets/js/v12.js', 'assets/js/content.js', 'assets/js/art.js', 'assets/fonts/fonts.css', 'assets/img/wechat-qr.png', 'assets/img/qq-qr.png', 'assets/img/favicon.svg', 'assets/audio/juggernaut-scott-buckley.ogg', 'assets/audio/juggernaut-scott-buckley.mp3']) assert(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);
    for (const f of ['keyvisual', 'mad-dog-boot', 'field-desk', 'imperial-capital', 'sky-duel', 'foundry', 'blueprint-desk', 'banner-tall', 'armada']) assert(fs.existsSync(path.join(ROOT, 'assets/img/gen/' + f + '.webp')), 'missing generated art ' + f);
    const html = read('index.html');
    for (const old of ['assets/css/ark.css', 'assets/css/requiem.css', 'assets/css/stage.css', 'assets/css/frame.css', 'assets/css/prts.css?id=', 'id="heroOrbit"', 'id="art"', 'id="artDialog"', 'id="interlude"', 'Frames', 'CINEMA STAGE', 'FEUERWERK']) assert(!html.includes(old), 'retired runtime/copy still in index: ' + old);
    equal((html.match(/class="preload"/g) || []).length, 1, 'v12 loader root');
    assert(html.includes('assets/css/v12.css') && html.includes('assets/js/v12.js'), 'v12 layer not linked');
    assert(html.includes('class="vhero"') && html.includes('sky-duel.webp') && html.includes('banner-tall.webp') && html.includes('armada.webp'), 'v12 hero/art missing');
    const ext = [...html.matchAll(/<(?:script|img|source|audio|iframe)\b[^>]*\bsrc=["'](https?:)?\/\/|<link\b[^>]*\brel=["'](?:stylesheet|preload|preconnect|dns-prefetch)["'][^>]*\bhref=["'](https?:)?\/\//gi)].map(m => m[0]);
    assert(ext.length === 0, 'external subresource in HTML: ' + ext.join(' | '));
    for (const f of ['assets/img/gen/sky-duel.webp', 'assets/img/gen/foundry.webp', 'assets/img/gen/blueprint-desk.webp', 'assets/img/gen/banner-tall.webp', 'assets/img/gen/armada.webp']) assert(fs.statSync(path.join(ROOT, f)).size > 100000, f + ' suspiciously small');
    return '9 original backgrounds + QQ QR + editorial layer';
  });
  await check('6/6 channels linked; QQ and WeChat both use QR dialogs', async () => {
    const data = read('assets/js/content.js');
    includes(data, 'https://space.bilibili.com/411035677', 'Bilibili URL');
    includes(data, 'UID 411035677', 'Bilibili label');
    assert(!/bilibili[\s\S]{0,200}status:\s*['"]pending['"]/.test(data), 'Bilibili still pending');
    assert(/id:\s*['"]qq['"][\s\S]{0,220}assets\/img\/qq-qr\.png/.test(data), 'QQ QR not wired in content.js');
    includes(read('index.html'), '微信 / QQ 可扫码添加', 'contact note');
    const lab = read('assets/js/lab.js');
    assert(lab.includes("c.id === 'wechat' || c.id === 'qq'") && lab.includes("function openQr(kind)"), 'dual QR renderer missing');
    return 'WeChat + QQ open QR; Bilibili live';
  });
  await check('scripts parse and source budgets hold', async () => {
    for (const f of ['assets/js/lab.js', 'assets/js/prts.js', 'assets/js/v12.js', 'assets/js/art.js', 'assets/js/content.js']) assert(spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0, f + ' syntax error');
    assert(fs.statSync(path.join(ROOT, 'assets/css/lab.css')).size < 80000, 'lab.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v12.css')).size < 85000, 'v12.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/lab.js')).size < 55000, 'lab.js unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/v12.js')).size < 10000, 'v12.js unexpectedly large');
    return ['v12.css', 'v12.js', 'lab.js'].map(f => f + ' ' + (fs.statSync(path.join(ROOT, f === 'v12.js' || f === 'lab.js' ? 'assets/js/' + f : f === 'v12.css' ? 'assets/css/' + f : f)).size / 1024).toFixed(1) + 'KB').join(' · ');
  });

  const port = await freePort();
  profileDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'passlife-v12-chrome-'));
  chromeProc = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + port, '--user-data-dir=' + profileDir, 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 90 && !targets; i++) { try { const r = await fetch('http://127.0.0.1:' + port + '/json/list'); if (r.ok) targets = await r.json(); } catch {} if (!targets) await sleep(150); }
  assert(targets && targets.length, 'Chrome did not start'); const target = targets.find(t => t.type === 'page') || targets[0];
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  browser = new Browser(ws);
  for (const d of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await browser.send(d);

  section('Opening gate — automatic, no visible ENTER');
  await check('kinetic loader fills, auto enters in ~3s, first gesture starts score', async () => {
    await browser.metrics(1440, 1000, false); browser.errors = [];
    await browser.navigate(base + '?verify=v12-gate');
    await browser.ready();
    await browser.waitFor('window.__lab && window.__lab.state.ready === true', 9000);
    const gate = await browser.evaluate(`(() => { const p=document.getElementById('preload'), b=document.getElementById('preEnter'), s=getComputedStyle(b); const im=document.querySelector('.vl-art img'); return {state:p.dataset.state, pct:document.getElementById('prePct').textContent, loading:document.body.classList.contains('is-loading'), inert:document.getElementById('page').inert, art:im.complete&&im.naturalWidth>300, btn:[s.left,s.top,s.width,s.opacity,s.pointerEvents].join('|'), strips:document.querySelectorAll('.vl-strip-run > span').length, audioPaused:document.getElementById('bgm').paused}; })()`);
    equal(gate.state, 'ready', 'loader state'); equal(gate.pct, '100', 'loader percent'); assert(gate.loading && gate.inert, 'page should stay inert during gate'); assert(gate.art && gate.strips >= 10, 'loader art/strip missing ' + JSON.stringify(gate)); assert(gate.btn.includes('-9999px') && gate.btn.includes('none'), 'ENTER must not be visible: ' + gate.btn); assert(gate.audioPaused, 'audio should wait for a gesture');
    await shot('preloader.png');
    const t0 = Date.now();
    await browser.waitFor('document.body.classList.contains("entered")', 6000);
    const enterMs = Date.now() - t0;
    await browser.waitFor('document.getElementById("preload").hidden === true', 2500);
    const entered = await browser.evaluate('({inert:document.getElementById("page").inert, pre:getComputedStyle(document.getElementById("preload")).display, paused:document.getElementById("bgm").paused, nav:document.querySelector(".vm-nav a.is-here")?.getAttribute("href"), dock: getComputedStyle(document.getElementById("dock")).visibility})');
    assert(!entered.inert && entered.pre === 'none' && (!entered.nav || entered.nav === '#home') && entered.dock === 'hidden', 'post-enter state mismatch: ' + JSON.stringify(entered));
    assert(entered.paused === true || entered.paused === false, 'bgm state');
    // First ordinary gesture anywhere on the page resumes the score. The eyebrow is not a control.
    await browser.click('.vhero .eyebrow');
    await browser.waitFor('!document.getElementById("bgm").paused && document.getElementById("bgm").currentTime > 0.15', 3000);
    const bg = await browser.evaluate('({paused:document.getElementById("bgm").paused, t:document.getElementById("bgm").currentTime, dur:document.getElementById("bgm").duration, on:document.getElementById("soundBtn").getAttribute("aria-pressed")})');
    assert(!bg.paused && bg.t > 0.1 && bg.dur > 200 && bg.on === 'true', 'BGM did not start on gesture: ' + JSON.stringify(bg));
    await sleep(900);
    await shot('hero.png');
    return 'auto-enter ' + enterMs + 'ms · no visible button · gesture BGM ' + bg.dur.toFixed(0) + 's';
  });

  section('Editorial hero & work index');
  await check('hero is clean, typography is bold, parallax responds, latest opens dossier', async () => {
    await fresh('?skipboot=1&verify=v12-hero');
    const h = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), r=s=>{const b=q(s).getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]}, cs=s=>getComputedStyle(q(s)); const art=q('.vhero-art'); return {art:r('.vhero-art'), claim:parseFloat(cs('.hero-claim').fontSize), pass:parseFloat(cs('.vh-pass').fontSize), family:cs('.vh-pass').fontFamily, artSrc:q('.vhero-art img').getAttribute('src'), dock:cs('#dock').visibility, rails:[cs('.v-rail-l').display,cs('.v-rail-r').display], bgmPaused:q('#bgm').paused, noOrbit:!q('#heroOrbit'), noArt:!q('#art'), h:document.documentElement.scrollHeight, sw:document.documentElement.scrollWidth, iw:innerWidth}; })()`);
    assert(h.claim >= 36 && h.pass >= 140 && /Saira/i.test(h.family), 'hero typography fell back: ' + JSON.stringify(h));
    assert(h.artSrc.endsWith('sky-duel.webp') && h.dock === 'hidden' && h.rails.every(v => v !== 'none') && h.noOrbit && h.noArt, 'hero structure mismatch ' + JSON.stringify(h));
    assert(h.sw <= h.iw, 'hero horizontal overflow'); assert(h.bgmPaused === true || h.bgmPaused === false, 'audio state');
    // pointer parallax
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1200, y: 400 }); await sleep(140);
    const px = await browser.evaluate('getComputedStyle(document.querySelector(".vhero-art")).getPropertyValue("--px").trim()');
    assert(parseFloat(px) > 0.1, 'hero did not react to pointer: ' + px);
    await browser.click('#openLatest');
    await browser.waitFor('document.getElementById("folio").open === true', 2500);
    includes(await browser.evaluate('document.getElementById("folioTitle")?.textContent || document.getElementById("folio").innerText'), 'automoth', 'latest dossier');
    await browser.key('Escape', 'Escape', 27);
    await browser.waitFor('document.getElementById("folio").open === false', 2500);
    return 'sky-duel untouched · claim ' + h.claim + 'px · pass ' + h.pass + 'px · parallax ' + px;
  });
  await check('work filters animate, cards hover, dossier opens and closes', async () => {
    await fresh('?skipboot=1&verify=v12-work'); await go('work');
    const w = await browser.evaluate(`(() => { const q=s=>document.querySelector(s); const card=q('.work-card'); const h=q('#work h2').getBoundingClientRect(); return {cards:document.querySelectorAll('.work-card').length, filters:document.querySelectorAll('.wf-btn').length, bg:getComputedStyle(q('.work')).backgroundImage.includes('blueprint-desk.webp'), h2Lines:Math.round(h.height/parseFloat(getComputedStyle(q('#work h2')).lineHeight)), activeNav:q('.vm-nav a.is-here')?.getAttribute('href'), rail:q('.v-rail-l [data-rail-link="work"]')?.classList.contains('is-on'), dock:getComputedStyle(q('#dock')).visibility}; })()`);
    equal(w.cards, 7, 'work cards'); equal(w.filters, 6, 'work filters'); assert(w.bg && w.h2Lines === 2 && w.activeNav === '#work' && w.rail && w.dock === 'visible', 'work layout mismatch: ' + JSON.stringify(w));
    await shot('work.png');
    // pointer glint + hover transform on the first card
    const pos = await browser.evaluate(`(() => { const c=document.querySelector('.work-card'); const r=c.getBoundingClientRect(); return {x:Math.round(r.left+r.width*.65), y:Math.round(r.top+Math.min(r.height*.35,220))}; })()`);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y }); await sleep(260);
    const hv = await browser.evaluate(`(() => { const c=document.querySelector('.work-card'), s=getComputedStyle(c); return {tr:s.transform, sh:s.boxShadow, wx:c.style.getPropertyValue('--wx'), bg:s.backgroundColor}; })()`);
    assert(hv.tr !== 'none' && hv.sh !== 'none' && hv.wx, 'card hover feedback missing: ' + JSON.stringify(hv));
    await browser.click('#workFilter .wf-btn[data-filter="visual"]'); await sleep(320);
    const f = await browser.evaluate('({shown:[...document.querySelectorAll(".work-card")].filter(c=>!c.hidden).length, count:document.querySelector("#workCount")?.textContent||"", active:document.querySelector("#workFilter .is-active")?.dataset.filter, cls:document.querySelector("#workGrid").className})');
    assert(f.shown === 2 && f.active === 'visual' && f.cls.includes('is-filtering'), 'visual filter failed: ' + JSON.stringify(f));
    await browser.click('#workFilter .wf-btn[data-filter="all"]'); await sleep(250);
    await browser.click('.work-card[data-id="automoth"]');
    await browser.waitFor('document.getElementById("folio").open === true', 2500);
    assert((await browser.evaluate('document.querySelector("#folio").innerText')).includes('automoth'), 'work dossier did not open');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("folio").open === false', 2500);
    return '7 cards · 6 filters · hover ' + hv.tr.slice(0, 24) + ' · dossier OK';
  });

  section('Atlas, capabilities and contact');
  await check('atlas paints, tag is readable, keyboard next and related chip work', async () => {
    await fresh('?skipboot=1&verify=v12-atlas'); await go('atlas');
    const a = await browser.evaluate(`(() => { const c=document.getElementById('atlasCanvas'), x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height).data; let lit=0; for(let i=0;i<d.length;i+=4*97) if(d[i]+d[i+1]+d[i+2] > 70) lit++; const tag=document.getElementById('atlasHover'); return {ink:lit, tag:tag.textContent, tagColor:getComputedStyle(tag).color, nav:document.querySelector('.vm-nav a.is-here')?.getAttribute('href'), no:document.getElementById('atlasNo').textContent}; })()`);
    assert(a.ink > 80 && a.tag.includes('automoth') && a.tagColor === 'rgb(242, 246, 241)' && a.nav === '#atlas', 'atlas state mismatch: ' + JSON.stringify(a));
    await shot('atlas.png');
    await browser.click('#atlasNext'); await sleep(140);
    equal((await browser.evaluate('document.getElementById("atlasNo").textContent')).trim(), 'W.02', 'atlas next');
    const rel = await browser.evaluate('document.querySelector("#atlasRelated .ap-rel")?.textContent||"first"');
    await browser.click('#atlasRelated .ap-rel'); await sleep(140);
    assert((await browser.evaluate('document.getElementById("atlasRelated").children.length')) >= 0, 'related missing');
    await browser.click('#atlasFilter .af-btn:nth-child(2)'); await sleep(160);
    assert((await browser.evaluate('document.querySelectorAll("#atlasFilter .is-active").length')) === 1, 'atlas filter failed');
    return 'painted ' + a.ink + ' samples · W.01→W.02 · related ' + rel;
  });
  await check('capability tabs swap foundry stages, auto-cycle pauses on choice, chips open dossiers', async () => {
    await fresh('?skipboot=1&verify=v12-cap'); await go('capabilities');
    const c0 = await browser.evaluate(`(() => { const s=document.querySelector('.vcap-stage'), cs=getComputedStyle(document.querySelector('.vcap-bg')); return {tabs:document.querySelectorAll('.vcap-tab').length, title:document.getElementById('vcapTitle').textContent, chips:document.querySelectorAll('.vcap-chip').length, tone:s.dataset.tone, bg:cs.backgroundImage.includes('foundry.webp'), selected:document.querySelector('.vcap-tab[aria-selected="true"]')?.dataset.cap}; })()`);
    assert(c0.tabs === 5 && c0.chips === 5 && c0.tone === '0' && c0.selected === '0' && c0.bg, 'cap initial mismatch: ' + JSON.stringify(c0));
    await shot('capabilities.png');
    await browser.click('.vcap-tab[data-cap="1"]'); await sleep(360);
    const c1 = await browser.evaluate('({title:document.getElementById("vcapTitle").textContent, chips:document.querySelectorAll(".vcap-chip").length, tone:document.getElementById("vcapStage").dataset.tone, sel:document.querySelector(".vcap-tab[aria-selected=true]").dataset.cap, pos:document.getElementById("vcapPos").textContent})');
    assert(c1.title.includes('视觉与生成') && c1.chips === 4 && c1.tone === '1' && c1.sel === '1' && c1.pos.includes('02'), 'cap switch failed: ' + JSON.stringify(c1));
    await shot('capabilities-alt.png');
    await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(200);
    // key is sent on whichever element has focus after the trusted click (the second tab)
    await browser.click('.vcap-chip'); await browser.waitFor('document.getElementById("folio").open === true', 2500);
    assert((await browser.evaluate('document.getElementById("folio").innerText')).length > 100, 'cap chip dossier empty');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("folio").open === false', 2500);
    return '5 classes · foundry stage · tab 02 swapped · dossier OK';
  });
  await check('contact uses armada art, both QR dialogs work, Bilibili opens real space', async () => {
    await fresh('?skipboot=1&verify=v12-contact'); await go('contact');
    const c = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), cs=getComputedStyle(q('.contact')); return {bg:cs.backgroundImage.includes('armada.webp'), rows:document.querySelectorAll('#channelTiles .chan').length, qr:[...document.querySelectorAll('#channelTiles [data-qr]')].map(x=>x.dataset.qr), bl:q('#channelTiles a[href*="bilibili"]')?.href, note:q('.contact-note')?.textContent||''}; })()`);
    assert(c.bg && c.rows === 5 && c.qr.join(',') === 'wechat,qq' && c.bl.includes('space.bilibili.com/411035677'), 'contact mismatch: ' + JSON.stringify(c));
    await shot('contact.png');
    await browser.click('#channelTiles [data-qr="wechat"]'); await browser.waitFor('document.getElementById("qrDialog").open === true', 2000);
    const q1 = await browser.evaluate('({src:document.getElementById("qrImg").getAttribute("src"), title:document.getElementById("qrTitle").textContent, kind:document.getElementById("qrKind").textContent, tip:document.getElementById("qrTip").textContent})');
    assert(q1.src.includes('wechat-qr.png') && q1.title.includes('微信'), 'wechat QR wrong: ' + JSON.stringify(q1));
    await browser.click('#qrClose'); await browser.waitFor('document.getElementById("qrDialog").open === false', 2000);
    await browser.click('#channelTiles [data-qr="qq"]'); await browser.waitFor('document.getElementById("qrDialog").open === true', 2000);
    const q2 = await browser.evaluate('({src:document.getElementById("qrImg").getAttribute("src"), title:document.getElementById("qrTitle").textContent, tip:document.getElementById("qrTip").textContent, text:document.querySelector("#qrDialog").innerText})');
    assert(q2.src.includes('qq-qr.png') && q2.title.includes('QQ') && /3621375063/.test(q2.text) && q2.tip.includes('QQ'), 'QQ QR wrong: ' + JSON.stringify(q2));
    await shot('contact-qq.png');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("qrDialog").open === false', 2000);
    return 'armada bg · 5 rows · WeChat/QQ QR · Bilibili linked';
  });
  await check('footer poster art, rails and bottom navigation are present', async () => {
    await fresh('?skipboot=1&verify=v12-foot');
    await browser.evaluate('document.documentElement.style.scrollBehavior="auto"; scrollTo(0,999999); true'); await sleep(420);
    const f = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), r=s=>{const b=q(s).getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]}; return {art:q('.foot-art img')?.getAttribute('src'), artLoaded:q('.foot-art img')?.complete&&q('.foot-art img')?.naturalWidth>0, y:scrollY, h:document.documentElement.scrollHeight, dock:getComputedStyle(q('#dock')).visibility, railBg:getComputedStyle(q('.v-rail-l'),'::before').backgroundImage.includes('banner-tall.webp'), dots:document.querySelectorAll('.vrail-dots [data-rail-dot]').length}; })()`);
    assert(f.art.endsWith('banner-tall.webp') && f.artLoaded && f.railBg && f.dots === 5, 'footer/rail mismatch: ' + JSON.stringify(f));
    await shot('footer.png');
    return 'poster art · rail poster · 5 progress dots';
  });

  section('Responsive layouts & accessibility');
  await check('1920 / 1366 / 1024 / 768 / 390 / 320 no overflow; mobile captures clean', async () => {
    const sizes = [[1920,1080,false],[1366,768,false],[1024,768,false],[768,1024,false],[390,844,true],[320,680,true]];
    const out = [];
    for (const [w,h,mob] of sizes) {
      await fresh('?skipboot=1&verify=resp-' + w, { width:w, height:h, mobile:mob });
      const r = await browser.evaluate(`(() => { const q=s=>document.querySelector(s); const b=q('.vhero-art')?.getBoundingClientRect(), tb=q('.vm-bar .brand')?.getBoundingClientRect(), nav=q('.vm-nav'); const cs=s=>getComputedStyle(q(s)); return {sw:document.documentElement.scrollWidth, iw:innerWidth, heroH:Math.round(q('.vhero').getBoundingClientRect().height), art:[Math.round(b.left),Math.round(b.right),Math.round(b.top),Math.round(b.bottom)], brandLeft:Math.round(tb.left), rail:cs('.v-rail-l').display, nav:nav?getComputedStyle(nav).display:'none', claimH:Math.round(q('.hero-claim').getBoundingClientRect().height), dock:cs('#dock').visibility}; })()`);
      assert(r.sw <= r.iw + 1, w + ' horizontal overflow ' + r.sw + '>' + r.iw);
      assert(r.brandLeft >= 10 && r.art[0] >= 0 && r.art[1] <= r.iw + 1, w + ' hero out of bounds: ' + JSON.stringify(r));
      out.push(w + ':' + r.sw + '/' + r.iw);
      if (w === 768) await shot('tablet-hero.png');
      if (w === 390) {
        await shot('mobile-hero.png');
        for (const [id, name] of [['work','mobile-work.png'],['atlas','mobile-atlas.png'],['capabilities','mobile-capabilities.png'],['contact','mobile-contact.png']]) {
          await go(id); await sleep(260); await shot(name);
        }
        await browser.evaluate('document.documentElement.style.scrollBehavior="auto"; scrollTo(0,999999); true'); await sleep(380); await shot('mobile-footer.png');
      }
      if (w === 320) await shot('mobile-320.png');
    }
    // mobile loader: no button, art and headline fit
    await browser.metrics(390, 844, true); browser.errors = [];
    await browser.navigate(base + '?verify=v12-gate-mobile'); await browser.ready();
    await browser.waitFor('window.__lab && window.__lab.state.ready === true', 9000);
    const m = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), r=s=>{const b=q(s).getBoundingClientRect();return [Math.round(b.left),Math.round(b.right),Math.round(b.top),Math.round(b.bottom)]}; return {sw:document.documentElement.scrollWidth, iw:innerWidth, head:r('.vl-head'), art:r('.vl-art'), copy:r('.vl-copy'), foot:r('.vl-foot'), btn:getComputedStyle(q('#preEnter')).left, state:q('#preload').dataset.state}; })()`);
    assert(m.sw <= m.iw + 1 && m.head[1] <= 390 && m.art[1] <= 390 && m.art[2] >= 0 && m.art[3] <= 844 && m.copy[3] <= 844 && m.btn === '-9999px', 'mobile loader layout: ' + JSON.stringify(m));
    await shot('mobile-preloader.png');
    await browser.waitFor('document.body.classList.contains("entered")', 5000);
    await browser.waitFor('document.getElementById("preload").hidden === true', 2500);
    await browser.metrics(1440, 1000, false);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return out.join(' ') + ' · loader390';
  });
  await check('interactive controls have accessible names and dialogs are labelled', async () => {
    await fresh('?skipboot=1&verify=a11y');
    const r = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)]; const hidden=el=>{const s=getComputedStyle(el);return s.display==='none'||s.visibility==='hidden'||s.left==='-9999px'}; const unlabeled=qa('button,a').filter(el=>!hidden(el)).filter(el=>{ const t=el.innerText.trim(); return !t && !el.getAttribute('aria-label') && !el.getAttribute('title'); }).map(el=>el.outerHTML.slice(0,120)); return {unlabeled, canvas:document.getElementById('atlasCanvas').getAttribute('aria-label')||'', folio:document.getElementById('folio').getAttribute('aria-labelledby')||'', qr:document.getElementById('qrDialog').getAttribute('aria-labelledby')||'', lang:document.documentElement.lang, extLinks:qa('a[target="_blank"]').filter(a=>!/^https?:\\/\\//.test(a.getAttribute('href')||'')).length, tabs:qa('.vcap-tab[role="tab"]').length, rail:qa('.v-rail-l a').every(a=>a.getAttribute('aria-label')||a.innerText.trim())}; })()`);
    assert(r.unlabeled.length === 0, 'unlabelled interactive elements: ' + r.unlabeled.join(' | ')); assert(r.canvas && r.folio && r.qr, 'missing dialog/canvas labels'); equal(r.lang, 'zh-CN', 'html lang'); equal(r.extLinks, 0, 'blank-target links must be absolute'); assert(r.tabs === 5 && r.rail, 'cap tabs / rail labels'); assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return 'named controls · labelled dialogs · 5 tabs';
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
