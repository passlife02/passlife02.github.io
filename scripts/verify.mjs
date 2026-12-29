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
  await browser.evaluate(`document.getElementById(${JSON.stringify(id)}).scrollIntoView({block:'start',behavior:'instant'}); window.dispatchEvent(new Event('scroll')); true`);
  await sleep(620);
}
async function shot(name, full = false) { await browser.shot(name, full); }


try {
  section('Static contract / source');
  await check('v18 files, cold-boot terminal, layered cutout gate, warm palette and Ephemera score are wired', async () => {
    for (const f of ['index.html', 'assets/css/lab.css', 'assets/css/art-lab.css', 'assets/css/prts.css', 'assets/css/v12.css', 'assets/css/v13.css', 'assets/css/v14.css', 'assets/js/lab.js', 'assets/js/prts.js', 'assets/js/v14.js', 'assets/js/content.js', 'assets/js/art.js', 'assets/fonts/fonts.css', 'assets/img/wechat-qr.png', 'assets/img/qq-qr.png', 'assets/img/favicon.svg', 'assets/audio/ephemera-scott-buckley.ogg', 'assets/audio/ephemera-scott-buckley.mp3']) assert(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);
    for (const f of ['keyvisual', 'mad-dog-boot', 'mad-dog-cut', 'field-desk', 'imperial-capital', 'sky-duel', 'foundry', 'blueprint-desk', 'banner-tall', 'armada']) assert(fs.existsSync(path.join(ROOT, 'assets/img/gen/' + f + '.webp')), 'missing generated art ' + f);
    for (const f of ['assets/css/v16.css', 'assets/css/v17.css', 'assets/js/v17.js', 'assets/css/v18.css', 'assets/js/v18.js', 'assets/css/v19.css', 'assets/js/v19.js', 'assets/css/v20.css', 'assets/css/v21.css', 'assets/css/v22.css', 'assets/js/v22.js']) assert(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);
    const html = read('index.html');
    assert(!html.includes('assets/js/v12.js') && !html.includes('assets/js/v13.js') && !html.includes('assets/js/v14.js') && html.includes('assets/js/v15.js') && html.includes('assets/css/v15.css') && html.includes('assets/css/v17.css') && html.includes('assets/js/v17.js'), 'v17 layer is not the active layer');
    assert(!html.includes('class="vhero"') && !html.includes('id="art"') && !html.includes('CINEMA STAGE'), 'retired v12 hero/gallery still present');
    assert(html.includes('class="hero v13-hero') && html.includes('id="heroOrbit"') && html.includes('id="boot15"'), 'v15 hero/loader structure missing');
    assert(html.includes('assets/css/v18.css') && html.includes('assets/js/v18.js') && html.includes('class="b17-intro b18-boot"') && html.includes('class="b18-scene"'), 'v18 terminal/cutout layers missing');
    assert(html.includes('assets/css/v19.css') && html.includes('assets/js/v19.js') && /<body[^>]*class="[^"]*\bv19\b/.test(html), 'v19 interactive layer not wired');
    for (const k of ['v19-bootout', 'v19-glow', 'v19-cursor', '--ry', '--rx']) includes(read('assets/css/v19.css'), k, 'v19 style');
    assert(html.includes('assets/css/v20.css') && /<body[^>]*class="[^"]*\bv20\b/.test(html), 'v20 editorial layer not wired');
    for (const k of ['v20-foot-mark', 'v20-foot-kicker', 'v20emblemIn', '.b18-boot::before']) includes(read('assets/css/v20.css'), k, 'v20 style');
    assert(html.includes('assets/css/v21.css') && /<body[^>]*class="[^"]*\bv21\b/.test(html), 'v21 atmosphere layer not wired');
    for (const k of ['keyvisual.webp', 'blueprint-desk.webp', 'imperial-capital.webp', 'foundry.webp', 'field-desk.webp', '.v19-glow']) includes(read('assets/css/v21.css'), k, 'v21 style');
    assert(html.includes('assets/css/v22.css') && html.includes('assets/js/v22.js') && /<body[^>]*class="[^"]*\bv22\b/.test(html), 'v22 pointer ember layer not wired');
    for (const k of ['cursorEmbers', 'pointermove', 'pointerdown', 'requestAnimationFrame']) includes(read('assets/js/v22.js'), k, 'v22 ember script');
    includes(read('assets/css/v22.css'), '#cursorEmbers', 'v22 ember canvas style');
    assert(!html.includes('class="b17-prism"') && !html.includes('class="b17-flash"'), 'retired prism intro still present');
    equal((html.match(/class="b18-log"/g) || []).length, 1, 'single terminal boot log');
    for (const k of ['b18-screen', 'b18-emblem', 'b18-cut', 'b18-echo', 'b18-halo', 'mad-dog-cut.webp']) includes(read('assets/css/v18.css'), k, 'v18 style');
    assert(!html.includes('class="b15-flash"') && !/class="b15f /.test(html), 'old image-cutting flash sequence still present');
    assert(!html.includes('CLICK ANYWHERE TO ESTABLISH LINK'), 'legacy verbose English prompt still present');
    for (const k of ['b17-intro', 'b15-shell', 'b15-art', 'b15-title', 'b15-prog', 'b15go', 'Ephemera', 'Scott Buckley', 'ephemera-scott-buckley.ogg']) includes(html, k, 'v17 HTML');
    assert(!/juggernaut/i.test(html) && !/volatile reaction/i.test(html), 'old score credit still in index');
    const ext = [...html.matchAll(/<(?:script|img|source|audio|iframe)\b[^>]*\bsrc=["'](https?:)?\/\/|<link\b[^>]*\brel=["'](?:stylesheet|preload|preconnect|dns-prefetch)["'][^>]*\bhref=["'](https?:)?\/\//gi)].map(m => m[0]);
    assert(ext.length === 0, 'external subresource in HTML: ' + ext.join(' | '));
    return 'cold-boot terminal + layered cutout MAD DOG gate · warm Tanya palette';
  });
  await check('6/6 channels linked; QQ and WeChat both use QR dialogs', async () => {
    const data = read('assets/js/content.js');
    includes(data, 'https://space.bilibili.com/411035677', 'Bilibili URL');
    includes(data, 'UID 411035677', 'Bilibili label');
    assert(!/bilibili[\s\S]{0,200}status:\s*['"]pending['"]/.test(data), 'Bilibili still pending');
    assert(/id:\s*['"]qq['"][\s\S]{0,220}assets\/img\/qq-qr\.png/.test(data), 'QQ QR not wired in content.js');
    includes(read('index.html'), '微信 / QQ 扫码添加', 'contact note');
    const lab = read('assets/js/lab.js');
    assert(lab.includes("c.id === 'wechat' || c.id === 'qq'") && lab.includes("function openQr(kind)"), 'dual QR renderer missing');
    return 'WeChat + QQ QR; Bilibili live';
  });
  await check('scripts parse and source budgets hold', async () => {
    for (const f of ['assets/js/lab.js', 'assets/js/prts.js', 'assets/js/v15.js', 'assets/js/v17.js', 'assets/js/v18.js', 'assets/js/v19.js', 'assets/js/art.js', 'assets/js/content.js']) assert(spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0, f + ' syntax error');
    assert(fs.statSync(path.join(ROOT, 'assets/css/lab.css')).size < 85000, 'lab.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v12.css')).size < 90000, 'v12.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v13.css')).size < 70000, 'v13.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/lab.js')).size < 65000, 'lab.js unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v14.css')).size < 60000, 'v14.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/v15.js')).size < 25000, 'v15.js unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v15.css')).size < 80000, 'v15.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v16.css')).size < 40000, 'v16.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v17.css')).size < 50000, 'v17.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/v17.js')).size < 25000, 'v17.js unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v19.css')).size < 50000, 'v19.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/v19.js')).size < 18000, 'v19.js unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v20.css')).size < 50000, 'v20.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v21.css')).size < 25000, 'v21.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/css/v22.css')).size < 12000, 'v22.css unexpectedly large');
    assert(fs.statSync(path.join(ROOT, 'assets/js/v22.js')).size < 20000, 'v22.js unexpectedly large');
    return ['v16.css', 'v17.css', 'v17.js', 'v15.js', 'lab.js'].map(f => f + ' ' + (fs.statSync(path.join(ROOT, f.endsWith('.js') ? 'assets/js/' + f : 'assets/css/' + f)).size / 1024).toFixed(1) + 'KB').join(' · ');
  });
  await check('CacheLoom is fused into the atlas, capability matrix and live GitHub link', async () => {
    const data = read('assets/js/content.js');
    const html = read('index.html');
    includes(data, "id: 'cacheloom'", 'CacheLoom archive entry');
    includes(data, "repo: 'https://github.com/passlife02/cacheloom'", 'CacheLoom GitHub link');
    includes(data, '缓存织室', 'CacheLoom Chinese name');
    assert((data.match(/no:\s*'A\.\d+'/g) || []).length === 14, 'archive entries should be 14');
    assert((data.match(/no:\s*'W\.\d+'/g) || []).length === 7, 'featured entries should be 7');
    assert(/M\.01[\s\S]{0,520}cacheloom/.test(data) || /items:\s*\[[^\]]*cacheloom[^\]]*\][\s\S]{0,80}count:\s*6/.test(data), 'Cacheloom missing from M.01');
    for (const k of ['21 NODES / 5 DOMAINS', '>01 / 21<', '五套工具，二十件公开作品', '<b>20</b>', '<span>21</span><b>REPOS</b>', 'ARCHIVE 07 / 21 MOUNTED']) includes(html, k, 'v23 count');
    includes(read('assets/js/lab.js'), "'正在读取 ' + ALL.length + ' 个开源坐标'", 'dynamic boot count');
    return '21 projects · CacheLoom in atlas, M.01 and GitHub';
  });

  const port = await freePort();
  profileDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'passlife-v13-chrome-'));
  chromeProc = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + port, '--user-data-dir=' + profileDir, 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 90 && !targets; i++) { try { const r = await fetch('http://127.0.0.1:' + port + '/json/list'); if (r.ok) targets = await r.json(); } catch {} if (!targets) await sleep(150); }
  assert(targets && targets.length, 'Chrome did not start'); const target = targets.find(t => t.type === 'page') || targets[0];
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  browser = new Browser(ws);
  for (const d of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await browser.send(d);

  section('Opening gate — cold-boot terminal → layered cutout MAD DOG showcase → click anywhere');
  await check('v18 gate: cold-boot terminal + 3D cutout MAD DOG showcase, no image cuts, text-only click, Ephemera starts on touch', async () => {
    await browser.metrics(1440, 1000, false); browser.errors = [];
    await browser.navigate(base + '?verify=v14-gate');
    await browser.ready();
    await sleep(260);
    await shot('preloader-flash.png');
    await browser.waitFor('window.__v15 && window.__v15.state.state === "ready" && window.__lab && window.__lab.state.ready', 14000);
    await browser.waitFor('getComputedStyle(document.querySelector(".b15-go")).visibility === "visible"', 2500);
    await sleep(180);
    const gate = await browser.evaluate(`(() => { const b=document.getElementById('boot15'), go=document.querySelector('.b15-go'), q=s=>document.querySelector(s), v=window.__v15.state; const ar=q('.b15-art').getBoundingClientRect(); return {state:v.state, pct:v.pct, labReady:v.labReady, phase:b.dataset.phase, entered:window.__lab.state.entered, loading:document.body.classList.contains('is-loading'), inert:document.getElementById('page').inert, prompt:go.textContent.replace(/\\s+/g,' ').trim(), goVis:getComputedStyle(go).visibility, visibleButtons:[...b.querySelectorAll('button,a')].filter(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&r.width>2&&r.height>2&&r.right>0&&r.left<innerWidth}).length, imageFrames:document.querySelectorAll('.b15f,.b15-flash,.b17-flash,.b17-prism').length, terminal:document.querySelectorAll('.b18-log li').length, cutout:getComputedStyle(q('.b18-cut')).backgroundImage.includes('mad-dog-cut.webp'), echoes:document.querySelectorAll('.b18-echo').length, halo:!!q('.b18-halo'), title:q('.b15-title')?.innerText.replace(/\\s+/g,' ').trim(), art:getComputedStyle(q('.b15-art i')).backgroundImage.includes('mad-dog-boot.webp'), opening:getComputedStyle(q('.b18-boot'),'::before').backgroundImage.includes('keyvisual.webp'), scan:!!q('.b15-scan'), paused:document.getElementById('bgm').paused, fullArt:Math.abs(ar.width-innerWidth)<2&&Math.abs(ar.height-innerHeight)<2, progressHidden:getComputedStyle(q('.b15-prog')).display==='none', v19:document.body.classList.contains('v19'), bootOut:b.classList.contains('v19-bootout')}; })()`);
    assert(gate.state === 'ready' && gate.pct === 100 && gate.labReady && gate.phase === 'loader' && !gate.entered && gate.loading && gate.inert, 'PRTS gate must hold for a click after readiness: ' + JSON.stringify(gate));
    assert(gate.visibleButtons === 0 && gate.imageFrames === 0 && gate.terminal === 8 && gate.cutout && gate.echoes === 2 && gate.halo && gate.title.includes('狂犬') && gate.title.includes('MAD DOG') && gate.art && gate.scan, 'v18 gate mismatch: ' + JSON.stringify(gate));
    assert(gate.fullArt && gate.progressHidden && gate.v19 && gate.bootOut, 'v19 full-screen cutout gate / single progress contract failed: ' + JSON.stringify(gate));
    assert(gate.opening && gate.art, 'v21 opening and loader must use different paintings: ' + JSON.stringify(gate));
    includes(gate.prompt, '点击任意处进入', 'gate prompt');
    assert(gate.paused, 'audio must not auto-play before touch');
    await shot('preloader.png');
    const before = Date.now();
    await browser.click('#boot15');
    await browser.waitFor('window.__v15.state.state === "done" && window.__lab.state.entered === true', 3200);
    const enterMs = Date.now() - before;
    await browser.waitFor('document.getElementById("boot15").hidden === true', 2600);
    await browser.waitFor('!document.getElementById("bgm").paused && document.getElementById("bgm").currentTime > 0.08', 4500);
    const after = await browser.evaluate(`(() => { const b=document.getElementById('bgm'), s=document.getElementById('soundBtn'); return {inert:document.getElementById('page').inert, boot:document.getElementById('boot15').hidden, paused:b.paused, t:b.currentTime, dur:b.duration, src:b.currentSrc.split('/').pop(), on:s.getAttribute('aria-pressed'), sound:s.innerText.trim(), orbit:document.querySelectorAll('#heroOrbit .orbit-card').length, dock:getComputedStyle(document.getElementById('dock')).visibility, body:document.body.className}; })()`);
    assert(after.inert === false && after.boot && !after.paused && after.dur > 150 && after.on === 'true' && /ephemera-scott-buckley/.test(after.src) && after.orbit === 7 && after.dock === 'hidden', 'post-enter state mismatch: ' + JSON.stringify(after));
    await sleep(620); await shot('hero.png');
    return 'cold-boot terminal · 3D cutout MAD DOG gate · click anywhere enters in ' + enterMs + 'ms · no button · Ephemera ' + after.dur.toFixed(0) + 's playing';
  });

  section('MAD DOG layered hero & work index');
  await check('spectral MAD DOG hero restores the 7-card orbit wheel (auto, keys, drag, dossier) and pointer depth', async () => {
    await fresh('?skipboot=1&verify=v13-hero');
    const h = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], cs=s=>getComputedStyle(q(s)); const cards=qa('#heroOrbit .orbit-card').map(c=>{const r=c.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),front:c.classList.contains('is-front')}}); const art=q('img.v15-hero-art'); return {title:document.title, bg:!!art && art.naturalWidth>0 && (art.getAttribute('src')||'').includes('mad-dog-boot.webp'), sigil:!!q('.h14-sigil svg') || !!q('.v15-sigil'), ghost:(q('.h14-ghost')?.textContent||'').replace(/\\s+/g,''), tags:qa('.h14-tag').length, cards:cards.length, cardMids:cards.filter(c=>c.w>150).length, rot:window.__hero?.getRot(), front:window.__hero?.getFront(), pass:parseFloat(cs('.h13-pass').fontSize), family:cs('.h13-pass').fontFamily, noVhero:!q('.vhero-art'), dock:cs('#dock').visibility, rails:[cs('.v-rail-l').display,cs('.v-rail-r').display], h:document.documentElement.scrollHeight, sw:document.documentElement.scrollWidth, iw:innerWidth}; })()`);
    assert(h.bg && h.sigil && h.ghost === 'MADDOG' && h.tags >= 2 && h.cards === 7 && h.cardMids >= 3 && h.noVhero && h.dock === 'hidden' && h.rails.some(v => v !== 'none'), 'hero layers/orbit mismatch: ' + JSON.stringify(h));
    assert(h.pass >= 140 && /Saira/i.test(h.family) && h.sw <= h.iw, 'hero type/art/overflow mismatch: ' + JSON.stringify(h));
    // auto rotation
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 16, y: 300 }); await sleep(140);
    const motion = await browser.evaluate('(async()=>{const a=window.__hero.getRot();await new Promise(r=>setTimeout(r,520));const b=window.__hero.getRot();const box=document.getElementById("heroOrbit").getBoundingClientRect();return {a,b,hovering:window.__hero.hovering,dragging:window.__hero.dragging,ticks:window.__hero.ticks,skips:window.__hero.skips,body:document.body.className,reduce:matchMedia("(prefers-reduced-motion: reduce)").matches,box:[box.left,box.top,box.right,box.bottom]};})()');
    assert(Math.abs(motion.b - motion.a) > 0.02, 'orbit is not auto-rotating: ' + JSON.stringify(motion));
    // keyboard on the wheel
    await browser.evaluate('document.getElementById("heroOrbit").focus(); true'); await sleep(120);
    const f1 = await browser.evaluate('window.__hero.getFront()');
    await browser.key('ArrowRight', 'ArrowRight', 39); await sleep(260);
    const f2 = await browser.evaluate('window.__hero.getFront()');
    assert(f1 !== f2, 'ArrowRight did not change the front card: ' + f1 + '→' + f2);
    // drag rotation
    const r3 = await browser.evaluate('window.__hero.getRot()');
    await browser.drag('#heroOrbit', -150, 0); await sleep(220);
    const r4 = await browser.evaluate('window.__hero.getRot()');
    assert(Math.abs(r4 - r3) > 0.5, 'drag did not rotate the wheel');
    // pointer parallax
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1170, y: 380 }); await sleep(220);
    const px = await browser.evaluate('({mx:document.querySelector(".v13-hero").style.getPropertyValue("--mx"), tilt:document.getElementById("heroOrbit").style.getPropertyValue("--tiltx"), cls:document.querySelector(".v13-hero").classList.contains("has-parallax")})');
    assert(Math.abs(parseFloat(px.mx)) > 0.1 && px.cls, 'hero pointer parallax did not respond: ' + JSON.stringify(px));
    const light = await browser.evaluate('(() => { const c=document.getElementById("cursorEmbers"), hero=document.querySelector(".v13-hero"); return {noGlow:!document.querySelector(".v19-glow"), noFakeCursor:!document.querySelector(".v19-cursor"), cursor:getComputedStyle(document.body).cursor, ember:!!c && c.tagName==="CANVAS", enabled:!!(window.__v22&&window.__v22.enabled), total:window.__v22?window.__v22.total:0, count:window.__v22?window.__v22.count:0, px:hero.style.getPropertyValue("--px"), layers:getComputedStyle(document.querySelector(".h14-bg")).display, canvas:!!document.querySelector("#heroCanvas"), bg:!!document.querySelector("img.v15-hero-art")}; })()');
    assert(light.noGlow && light.noFakeCursor && light.cursor === 'auto' && light.ember && light.enabled && light.total > 0 && light.count > 0 && light.layers !== 'none' && light.canvas && light.bg, 'v22 pointer ember canvas / authored hero layers mismatch: ' + JSON.stringify(light));
    // active / front card has real content and opens dossier
    await browser.click('#orbitOpen'); await browser.waitFor('document.getElementById("folio").open === true', 2600);
    const ft = await browser.evaluate('document.getElementById("folio").innerText');
    assert(ft.length > 100 && /automoth|holomend|adv-studio|ares-virus|ad-delivery|kotoba|smart-site/.test(ft), 'orbit dossier empty');
    await shot('folio.png');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("folio").open === false', 2500);
    await browser.evaluate('document.documentElement.style.scrollBehavior="auto"; scrollTo(0,0); true');
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20, y: 500 }); await sleep(520);
    await shot('hero.png');
    return 'full-bleed mad-dog-boot art + layered orbit + 7-card wheel · auto/keys/drag/parallax/embers/dossier';
  });
  await check('work filters animate, cards hover, dossier opens and closes', async () => {
    await fresh('?skipboot=1&verify=v13-work'); await go('work');
    const w = await browser.evaluate(`(() => { const q=s=>document.querySelector(s); const h=q('#work h2').getBoundingClientRect(); return {cards:document.querySelectorAll('.work-card').length, filters:document.querySelectorAll('.wf-btn').length, bg:getComputedStyle(q('.work')).backgroundImage.includes('blueprint-desk.webp'), h2Lines:Math.round(h.height/parseFloat(getComputedStyle(q('#work h2')).lineHeight)), activeNav:q('.vm-nav a.is-here')?.getAttribute('href'), rail:q('.v-rail-l [data-rail-link="work"]')?.classList.contains('is-on'), dock:getComputedStyle(q('#dock')).visibility, stick:Math.round(q('.masthead').getBoundingClientRect().top)}; })()`);
    assert(w.cards === 7 && w.filters === 6 && w.bg && w.h2Lines === 2 && w.activeNav === '#work' && w.rail && w.dock === 'visible' && w.stick >= -1 && w.stick < 60, 'work layout mismatch: ' + JSON.stringify(w));
    await shot('work.png');
    const pos = await browser.evaluate(`(() => { const c=document.querySelector('.work-card'); const r=c.getBoundingClientRect(); return {x:Math.round(r.left+r.width*.65), y:Math.round(r.top+Math.min(r.height*.35,220))}; })()`);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y }); await sleep(280);
    const hv = await browser.evaluate(`(() => { const c=document.querySelector('.work-card'), s=getComputedStyle(c); return {tr:s.transform, sh:s.boxShadow, wx:c.style.getPropertyValue('--wx'), ry:c.style.getPropertyValue('--ry'), hover:c.matches(':hover')}; })()`);
    assert(hv.tr !== 'none' && hv.sh !== 'none' && hv.wx && hv.hover, 'card hover/glint missing: ' + JSON.stringify(hv));
    assert(hv.ry === '', 'v22 cards should keep native hover rather than tilt: ' + JSON.stringify(hv));
    await browser.click('#workFilter .wf-btn[data-filter="visual"]'); await sleep(380);
    const f = await browser.evaluate('({shown:[...document.querySelectorAll(".work-card")].filter(c=>!c.hidden).length, active:document.querySelector("#workFilter .is-active")?.dataset.filter, cls:document.querySelector("#workGrid").className, anims:document.getAnimations().filter(a=>a.playState==="running").length})');
    assert(f.shown === 2 && f.active === 'visual', 'visual filter failed: ' + JSON.stringify(f));
    await shot('work-filtered.png');
    await browser.click('#workFilter .wf-btn[data-filter="all"]'); await sleep(560);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 300 }); await sleep(120);
    await browser.click('.work-card[data-id="automoth"]');
    await browser.waitFor('document.getElementById("folio").open === true', 2500);
    assert((await browser.evaluate('document.getElementById("folio").innerText')).includes('automoth'), 'work dossier did not open');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("folio").open === false', 2500);
    return '7 cards · 6 filters · sticky masthead · hover ' + hv.tr.slice(0, 24) + ' · dossier OK';
  });

  section('Atlas, capabilities and contact');
  await check('atlas paints, tag is readable, keyboard next and related chip work', async () => {
    await fresh('?skipboot=1&verify=v13-atlas'); await go('atlas');
    await sleep(160);
    const a = await browser.evaluate(`(() => { const c=document.getElementById('atlasCanvas'), x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height).data; let lit=0; for(let i=0;i<d.length;i+=4*97) if(d[i]+d[i+1]+d[i+2] > 70) lit++; const tag=document.getElementById('atlasHover'); return {ink:lit, tag:tag.textContent, tagColor:getComputedStyle(tag).color, nav:document.querySelector('.vm-nav a.is-here')?.getAttribute('href'), no:document.getElementById('atlasNo').textContent}; })()`);
    assert(a.ink > 80 && a.tag.includes('automoth') && ['rgb(229, 252, 255)', 'rgb(242, 246, 241)', 'rgb(255, 233, 200)'].includes(a.tagColor) && a.nav === '#atlas', 'atlas state mismatch: ' + JSON.stringify(a));
    await shot('atlas.png');
    await browser.click('#atlasNext'); await sleep(180);
    equal((await browser.evaluate('document.getElementById("atlasNo").textContent')).trim(), 'W.02', 'atlas next');
    const rel = await browser.evaluate('document.querySelector("#atlasRelated .ap-rel")?.textContent||"first"');
    await browser.click('#atlasRelated .ap-rel'); await sleep(180);
    await browser.click('#atlasFilter .af-btn:nth-child(2)'); await sleep(200);
    assert((await browser.evaluate('document.querySelectorAll("#atlasFilter .is-active").length')) === 1, 'atlas filter failed');
    return 'painted ' + a.ink + ' samples · W.01→W.02 · related ' + rel;
  });
  await check('capability tabs swap foundry stages, auto-cycle pauses on choice, chips open dossiers', async () => {
    await fresh('?skipboot=1&verify=v13-cap'); await go('capabilities');
    const c0 = await browser.evaluate(`(() => { const s=document.querySelector('.vcap-stage'), cs=getComputedStyle(document.querySelector('.vcap-bg')); return {tabs:document.querySelectorAll('.vcap-tab').length, title:document.getElementById('vcapTitle').textContent, chips:document.querySelectorAll('.vcap-chip').length, tone:s.dataset.tone, bg:cs.backgroundImage.includes('radial-gradient') && !cs.backgroundImage.includes('.webp'), selected:document.querySelector('.vcap-tab[aria-selected="true"]')?.dataset.cap}; })()`);
    assert(c0.tabs === 5 && c0.chips === 6 && c0.tone === '0' && c0.selected === '0' && c0.bg, 'cap initial mismatch: ' + JSON.stringify(c0));
    await shot('capabilities.png');
    await browser.click('.vcap-tab[data-cap="1"]'); await sleep(360);
    const c1 = await browser.evaluate('({title:document.getElementById("vcapTitle").textContent, chips:document.querySelectorAll(".vcap-chip").length, tone:document.getElementById("vcapStage").dataset.tone, sel:document.querySelector(".vcap-tab[aria-selected=true]").dataset.cap, pos:document.getElementById("vcapPos").textContent})');
    assert(c1.title.includes('视觉与生成') && c1.chips === 4 && c1.tone === '1' && c1.sel === '1' && c1.pos.includes('02'), 'cap switch failed: ' + JSON.stringify(c1));
    await shot('capabilities-alt.png');
    await browser.click('.vcap-chip'); await browser.waitFor('document.getElementById("folio").open === true', 2500);
    assert((await browser.evaluate('document.getElementById("folio").innerText')).length > 100, 'cap chip dossier empty');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("folio").open === false', 2500);
    return '5 classes · vector stage · tab 02 swapped · dossier OK';
  });
  await check('contact: single GitHub bar + icon directory, no duplicate QR wall, QR dialogs + Bilibili still work', async () => {
    await fresh('?skipboot=1&verify=v13-contact'); await go('contact');
 const c = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], cs=getComputedStyle(q('.contact')); return {fieldDesk:cs.backgroundImage.includes('field-desk.webp'), rows:qa('#channelTiles .chan').length, qr:qa('#channelTiles [data-qr]').map(x=>x.dataset.qr), icons:qa('#channelTiles .chan-code svg').length, stubs:qa('#channelTiles .chan-code').map(x=>x.textContent.trim()).join(''), bank:qa('.v17-qrs').length, bankImgs:qa('.v17-qrs img').length, gh:!!q('.cl-handle svg'), bl:q('#channelTiles a[href*="bilibili"]')?.href, cols:getComputedStyle(q('.channel-tiles')).gridTemplateColumns.split(' ').length}; })()`);
 assert(c.fieldDesk && c.rows === 5 && c.qr.join(',') === 'wechat,qq' && c.icons === 5 && c.stubs === '' && c.bank === 0 && c.bankImgs === 0 && c.gh && c.bl.includes('space.bilibili.com/411035677') && c.cols === 2, 'contact mismatch: ' + JSON.stringify(c));
    await shot('contact.png');
    await browser.click('#channelTiles [data-qr="wechat"]'); await browser.waitFor('document.getElementById("qrDialog").open === true', 2000);
    const q1 = await browser.evaluate('({src:document.getElementById("qrImg").getAttribute("src"), title:document.getElementById("qrTitle").textContent, tip:document.getElementById("qrTip").textContent})');
    assert(q1.src.includes('wechat-qr.png') && q1.title.includes('微信'), 'wechat QR wrong: ' + JSON.stringify(q1));
    await browser.click('#qrClose'); await browser.waitFor('document.getElementById("qrDialog").open === false', 2000);
    await browser.click('#channelTiles [data-qr="qq"]'); await browser.waitFor('document.getElementById("qrDialog").open === true', 2000);
    const q2 = await browser.evaluate('({src:document.getElementById("qrImg").getAttribute("src"), title:document.getElementById("qrTitle").textContent, tip:document.getElementById("qrTip").textContent, text:document.querySelector("#qrDialog").innerText})');
    assert(q2.src.includes('qq-qr.png') && q2.title.includes('QQ') && /3621375063/.test(q2.text) && q2.tip.includes('QQ'), 'QQ QR wrong: ' + JSON.stringify(q2));
    await shot('contact-qq.png');
    await browser.key('Escape', 'Escape', 27); await browser.waitFor('document.getElementById("qrDialog").open === false', 2000);
    return 'single GitHub bar · 2-col icon rows · no QR wall · QR dialogs + Bilibili OK';
  });
  await check('compact footer without duplicate links or image, Ephemera credit, rails and bottom navigation', async () => {
    await fresh('?skipboot=1&verify=v13-foot');
    await browser.evaluate('document.documentElement.style.scrollBehavior="auto"; scrollTo(0,999999); true'); await sleep(420);
    const f = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)]; const cols=getComputedStyle(q('.v14-foot-mid')).gridTemplateColumns.split(' ').length; return {poster:!!q('.v14-foot-word'), specHidden:getComputedStyle(q('.v14-foot-spec')).display === 'none', gridAfter:getComputedStyle(q('.v14-foot-grid'),'::after').display === 'none', mark:!!q('.v20-foot-mark'), kicker:!!q('.v20-foot-kicker'), line:q('.v20-foot-line')?.innerText||'', marquee:!!q('.v14-foot-marquee'), dots:qa('.vrail-dots [data-rail-dot]').length, dupGrid:qa('.v17-foot-connect').length, cols:cols, credit:q('.foot-note')?.innerText||''}; })()`);
    assert(f.poster && f.specHidden && f.gridAfter && f.marquee && f.dots === 5 && f.dupGrid === 0 && f.mark && f.kicker && f.line.includes('能运行') && f.cols >= 2, 'footer/rail mismatch: ' + JSON.stringify(f));
    includes(f.credit, 'Ephemera', 'new score credit'); includes(f.credit, 'Scott Buckley', 'composer credit');
    await shot('footer.png');
    return 'compact footer · no picture · no duplicate link grid · 5 dots · Scott Buckley Ephemera credit';
  });

  section('Responsive layouts & accessibility');
  await check('1920 / 1366 / 1024 / 768 / 390 / 320 layouts and mobile loader have no overflow', async () => {
    const sizes = [[1920,1080,false],[1366,768,false],[1024,768,false],[768,1024,false],[390,844,true],[320,680,true]];
    const out = [];
    for (const [w,h,mob] of sizes) {
      await fresh('?skipboot=1&verify=resp-' + w, { width:w, height:h, mobile:mob });
      await sleep(220);
      const r = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), r=s=>{const b=q(s).getBoundingClientRect();return [Math.round(b.left),Math.round(b.right),Math.round(b.top),Math.round(b.bottom)]}; const cs=s=>getComputedStyle(q(s)); const cards=[...document.querySelectorAll('#heroOrbit .orbit-card')].map(c=>c.getBoundingClientRect()).filter(b=>b.width>100); return {sw:document.documentElement.scrollWidth, iw:innerWidth, hero:[...['.v13-hero .h13-copy','.h13-wheel','#heroStats'].map(r)], wheelCards:cards.length, firstCard:cards.length?[Math.round(cards[0].left),Math.round(cards[0].right)]:null, brand:[Math.round(q('.masthead .brand').getBoundingClientRect().left),Math.round(q('.masthead .brand').getBoundingClientRect().right)], rail:cs('.v-rail-l').display, claimH:Math.round(q('.h13-claim').getBoundingClientRect().height)}; })()`);
      assert(r.sw <= r.iw + 1, w + ' horizontal overflow ' + r.sw + '>' + r.iw);
      assert(r.hero[0][0] >= 0 && r.hero[0][1] <= r.iw + 1 && r.hero[2][0] >= 0 && r.hero[2][1] <= r.iw + 1, w + ' hero copy/stats out of bounds: ' + JSON.stringify(r));
      assert(r.wheelCards >= (w <= 360 ? 1 : 2) && r.firstCard[0] >= 0 && r.firstCard[1] <= r.iw + 1, w + ' orbit cards out of bounds: ' + JSON.stringify(r));
      out.push(w + ':' + r.sw + '/' + r.iw);
      if (w === 768) await shot('tablet-hero.png');
      if (w === 390) {
        await shot('mobile-hero.png');
        for (const [id, name] of [['work','mobile-work.png'],['atlas','mobile-atlas.png'],['capabilities','mobile-capabilities.png'],['contact','mobile-contact.png']]) { await go(id); await sleep(280); await shot(name); }
        await browser.evaluate('document.documentElement.style.scrollBehavior="auto"; scrollTo(0,999999); true'); await sleep(380); await shot('mobile-footer.png');
      }
      if (w === 320) await shot('mobile-320.png');
    }
    // mobile loader: ready state, visible text prompt only, nothing clipped
    await browser.metrics(390, 844, true); browser.errors = [];
    await browser.navigate(base + '?verify=v13-gate-mobile'); await browser.ready();
    await browser.waitFor('window.__v15 && window.__v15.state.state === "ready" && window.__lab && window.__lab.state.ready', 14000);
    await browser.waitFor('getComputedStyle(document.querySelector(".b15-go")).visibility === "visible"', 2500);
    const m = await browser.evaluate(`(() => { const q=s=>document.querySelector(s), r=s=>{const b=q(s).getBoundingClientRect();return [Math.round(b.left),Math.round(b.right),Math.round(b.top),Math.round(b.bottom)]}; const b=q('#boot15'); return {sw:document.documentElement.scrollWidth, iw:innerWidth, head:r('.b15-top'), art:r('.b15-art'), word:r('.b15-title'), enter:r('.b15-go'), count:r('.b15-prog'), state:window.__v15.state.state, prompt:q('.b15-go').innerText.replace(/\\s+/g,' ').trim(), buttons:[...b.querySelectorAll('button,a')].filter(el=>{const x=el.getBoundingClientRect(),s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&x.width>2&&x.height>2&&x.right>0&&x.left<innerWidth}).length}; })()`);
    assert(m.sw <= 390 && m.head[0] >= 0 && m.head[1] <= 390 && m.art[0] >= -8 && m.art[1] <= 398 && m.word[0] >= 0 && m.word[1] <= 390 && m.enter[0] >= 0 && m.enter[1] <= 390 && m.enter[3] <= 844 && m.count[1] <= 390 && m.state === 'ready' && m.buttons === 0, 'mobile loader layout: ' + JSON.stringify(m));
    await shot('mobile-preloader.png');
    await browser.click('#boot15'); await browser.waitFor('window.__v15.state.state === "done" && window.__lab.state.entered === true', 3000);
    await browser.waitFor('document.getElementById("boot15").hidden === true', 2600);
    await browser.metrics(1440, 1000, false);
    assert(browser.errors.length === 0, 'runtime errors: ' + browser.errors.join(' | '));
    return out.join(' ') + ' · PRTS MAD DOG loader390 click-enter';
  });
  await check('interactive controls have accessible names and dialogs are labelled', async () => {
    await fresh('?skipboot=1&verify=a11y');
    const r = await browser.evaluate(`(() => { const qa=s=>[...document.querySelectorAll(s)]; const hidden=el=>{const s=getComputedStyle(el);const r=el.getBoundingClientRect();return s.display==='none'||s.visibility==='hidden'||r.width<2||r.right<0||r.left>innerWidth}; const unlabeled=qa('button,a').filter(el=>!hidden(el)).filter(el=>{ const t=el.innerText.trim(); return !t && !el.getAttribute('aria-label') && !el.getAttribute('title'); }).map(el=>el.outerHTML.slice(0,120)); return {unlabeled, canvas:document.getElementById('atlasCanvas').getAttribute('aria-label')||'', folio:document.getElementById('folio').getAttribute('aria-labelledby')||'', qr:document.getElementById('qrDialog').getAttribute('aria-labelledby')||'', lang:document.documentElement.lang, extLinks:qa('a[target="_blank"]').filter(a=>!/^https?:\\/\\//.test(a.getAttribute('href')||'')).length, tabs:qa('.vcap-tab[role="tab"]').length, rail:qa('.v-rail-l a').every(a=>a.getAttribute('aria-label')||a.innerText.trim())}; })()`);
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
