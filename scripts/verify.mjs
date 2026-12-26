#!/usr/bin/env node
/* Dependency-free verification for PASSLIFE // 02 — FEUERWERK (v4).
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
      await sleep(90);
    }
    throw new Error('waitFor timed out: ' + expression + (lastErr ? ' (' + lastErr.message + ')' : ''));
  }
  async ready(timeout = 11000) {
    await this.waitFor('document.readyState === "complete" && !!document.body && document.body.classList.contains("is-ready")', timeout);
    await this.evaluate('document.fonts.ready.then(() => true)');
    await sleep(350);
  }
  async metrics(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
    await sleep(220);
  }
  async navigate(url) {
    this.base = new URL(url).origin + '/';
    await this.send('Page.navigate', { url });
  }
  async goto(url) {
    await this.navigate(url);
    await this.ready();
    await this.waitFor('!!document.getElementById("boot") && document.getElementById("boot").classList.contains("is-done")', 9000);
    await sleep(150);
  }
  async key(key, code, keyCode) {
      await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async scrollThrough() {
    return this.evaluate(`(async () => {
      const step = Math.max(280, Math.floor(innerHeight * 0.72));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 260));
      for (const el of document.querySelectorAll('[data-reveal]:not(.is-visible)')) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 150));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 350));
      return {
        revealed: document.querySelectorAll('[data-reveal].is-visible').length,
        total: document.querySelectorAll('[data-reveal]').length,
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        h: document.documentElement.scrollHeight
      };
    })()`);
  }
  async screenshot(name, full = false) {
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
let chrome = null;
let ws = null;
let profileDir = null;
let browser = null;

try {
  section('Static delivery & source invariants');
  await check('entry document + core local assets respond 200', async () => {
    const needed = [
      'index.html', 'assets/css/ashfront.css', 'assets/js/content.js', 'assets/js/art.js', 'assets/js/ashfront.js', 'assets/js/warroom.js',
      'assets/fonts/fonts.css', 'assets/fonts/noto-sans-sc-900.woff2', 'assets/fonts/saira-var.woff2', 'assets/fonts/Saira-OFL.txt',
      'assets/fonts/unifraktur-400-normal.woff2', 'assets/fonts/stencil-400-normal.woff2', 'assets/fonts/cormorant-600-italic.woff2',
      'assets/fonts/specialelite-400-normal.woff2', 'assets/fonts/OFL.txt', 'assets/fonts/LICENSE-specialelite.txt',
      'assets/img/avatar.png', 'assets/img/favicon.svg', 'assets/img/citadel.svg', 'assets/img/og-cover.png',
      'scripts/subset-fonts.mjs', 'scripts/noto-sans-sc-900.chars.txt',
    ];
    for (const rel of needed) {
      const r = await fetch(new URL(rel, base));
      assert(r.status === 200, `${rel} returned ${r.status}`);
    }
    return `${needed.length} files`;
  });
  await check('v4 page drops old framework stylesheets and uses FEUERWERK entry', async () => {
    const html = read('index.html');
    assert(html.includes('assets/css/ashfront.css'), 'ashfront.css missing from index');
    for (const old of ['assets/css/style.css', 'assets/css/overdrive.css', 'assets/css/field.css', 'assets/js/app.js', 'assets/js/atlas.js']) {
      assert(!html.includes(old), `stale dependency still linked: ${old}`);
      assert(!fs.existsSync(path.join(ROOT, old)), `legacy v1-v3 asset still in tree: ${old}`);
    }
    assert(/<html lang="zh-CN"/.test(html) && /<h1[\s>]/.test(html), 'missing zh-CN / h1');
    assert(html.includes('FEUERWERK') && html.includes('灰烬作战档案'), 'v4 title missing');
    return 'no stale CSS/JS links';
  });
  await check('all local href/src targets referenced by index exist', async () => {
    const html = read('index.html');
    const refs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1]);
    const local = [...new Set(refs.filter((u) => !/^(https?:|mailto:|tel:|data:)/i.test(u)))];
    for (const rel of local) {
      const file = path.join(ROOT, rel.split('?')[0]);
      assert(fs.existsSync(file), `missing referenced file: ${rel}`);
    }
    return `${local.length} local targets`;
  });
  await check('font stack is trimmed to active faces, licenses kept', async () => {
    const css = read('assets/fonts/fonts.css');
    const faces = (css.match(/@font-face/g) || []).length;
    assert(faces === 10, `expected 10 active faces, found ${faces}`);
    for (const gone of ['Barlow Condensed', 'Noto Serif SC', 'barlow-condensed', 'noto-serif']) assert(!css.includes(gone), `obsolete font in css: ${gone}`);
    for (const stale of ['barlow-condensed-700.woff2', 'barlow-condensed-800.woff2', 'noto-serif-sc-900-0.woff2']) assert(!fs.existsSync(path.join(ROOT, 'assets/fonts', stale)), `stale font file still present: ${stale}`);
    const bytes = fs.statSync(path.join(ROOT, 'assets/fonts/noto-sans-sc-900.woff2')).size;
    assert(bytes > 60000, `CJK subset too small (${bytes} bytes)`);
    return `${faces} faces, CJK subset ${bytes} bytes`;
  });
  await check('JavaScript parses and page JS has no leftover placeholder markers', async () => {
    for (const rel of ['assets/js/content.js', 'assets/js/art.js', 'assets/js/ashfront.js', 'assets/js/warroom.js', 'scripts/verify.mjs', 'scripts/subset-fonts.mjs']) {
      const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
      assert(r.status === 0, `${rel}: ${(r.stderr || '').split('\n')[0]}`);
    }
    for (const rel of ['index.html', 'assets/css/ashfront.css', 'assets/js/ashfront.js', 'assets/js/warroom.js']) {
      const src = read(rel);
      assert(!/\b(TODO|FIXME|Lorem ipsum)\b/i.test(src), `placeholder text in ${rel}`);
    }
    return 'node --check ×6';
  });
  await check('legal footer marks it as an original, unofficial visual experiment', async () => {
    const html = read('index.html');
    for (const phrase of ['独立视觉实验，非官方作品', '鹰角网络', '《谭雅战记》', '未使用其美术、标志或文本', '所有作品图形均为原创 SVG']) {
      assert(html.includes(phrase), `footer disclaimer missing: ${phrase}`);
    }
    return 'original-art disclaimer present';
  });

  const chromePath = findChrome();
  const debugPort = await freePort();
  profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife02-v4-'));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-networking', '--disable-sync', '--mute-audio', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profileDir}`, 'about:blank',
  ], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
    if (!target) await sleep(120);
  }
  assert(target, 'headless Chrome did not expose a page target');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  browser = new Browser(ws);
  for (const domain of ['Page', 'Runtime', 'Network', 'Log']) await browser.send(domain + '.enable');
  await browser.send('Browser.grantPermissions', { origin: new URL(base).origin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {});

  section('Desktop — boot gate, structure & first impression (1440 × 1000)');
  await browser.metrics(1440, 1000, false);
  await browser.navigate(base + '?boot=1');
  await browser.waitFor('document.readyState === "complete" && !!document.getElementById("boot") && !document.getElementById("boot").classList.contains("is-done")', 8000);
  await check('boot film is shown before content is released', async () => {
    const s = await browser.evaluate(`(() => {
      const b = document.getElementById('boot'), p = document.getElementById('bootPercent'), cs = getComputedStyle(b);
      return { visible: cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5, done: b.classList.contains('is-done'),
        ready: document.body.classList.contains('is-ready'), pct: p ? p.textContent : '', title: document.querySelector('.boot-word')?.textContent?.trim() || '' };
    })()`);
    assert(s.visible && !s.done && !s.ready, 'boot gate skipped too early: ' + JSON.stringify(s));
    assert(/^\d+$/.test(s.pct) && Number(s.pct) <= 100, `boot progress unexpected: ${s.pct}`);
    await browser.screenshot('boot.png');
    return `boot open at ${s.pct}%`;
  });
  await check('boot completes, reveals body and records the session marker', async () => {
    await browser.waitFor('document.body.classList.contains("is-ready") && document.getElementById("boot").classList.contains("is-done") && getComputedStyle(document.getElementById("boot")).visibility === "hidden"', 12000);
    await browser.evaluate('document.fonts.ready.then(() => true)');
    await sleep(180);
    const s = await browser.evaluate(`(() => { const b = document.getElementById('boot'), cs = getComputedStyle(b); return { booted: sessionStorage.getItem('af_booted'), bootHidden: b.classList.contains('is-done') && cs.visibility === 'hidden' && cs.pointerEvents === 'none', ariaHidden: b.getAttribute('aria-hidden'), scrollX: scrollX }; })()`);
    assert(s.bootHidden && s.ariaHidden === 'true' && s.booted === '1', 'boot completion state incomplete: ' + JSON.stringify(s));
    return 'is-ready + af_booted=1';
  });
  await browser.screenshot('hero.png');
  await check('core data renders: 4 stats, 5 fronts, 13 archive records, 6 channels, 7 armory works', async () => {
    const s = await browser.evaluate(`({
      stats: document.querySelectorAll('#heroStats .stat').length,
      principles: document.querySelectorAll('#principleList li.principle').length,
      fronts: document.querySelectorAll('#frontlineGrid .front-card').length,
      ledger: document.querySelectorAll('#ledgerRows .ledger-row').length,
      seals: document.querySelectorAll('#sealGrid .seal').length,
      linked: document.querySelectorAll('#sealGrid .is-linked').length,
      pending: document.querySelectorAll('#sealGrid .is-unlinked').length,
      roster: document.querySelectorAll('#armoryRoster .roster-item').length,
      artSvg: document.querySelectorAll('#armoryArt svg').length,
      artNodes: document.querySelectorAll('#armoryArt svg *').length,
      artTitle: document.getElementById('apTitle')?.textContent || '',
      warNodes: document.querySelectorAll('#warNodes .wnode').length,
      warLines: document.querySelectorAll('#warLines *').length,
      warTitle: document.getElementById('wpTitle').textContent,
      h: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, iw: innerWidth,
      title: document.title
    })`);
    assert(s.stats === 4 && s.principles === 3 && s.fronts === 5 && s.ledger === 13 && s.seals === 6 && s.linked === 2 && s.pending === 4, 'content counts wrong: ' + JSON.stringify(s));
    assert(s.roster === 7 && s.artSvg === 1 && s.artNodes > 30 && s.warNodes === 20 && s.warLines >= 20, 'armory/warroom initial state wrong');
    assert(s.sw <= s.iw, `horizontal overflow: scrollWidth ${s.sw} > ${s.iw}`);
    assert(s.artTitle.includes('automoth') && s.warTitle === 'automoth', 'initial featured project mismatch');
    return `${s.warNodes} coordinates, ${s.artNodes} SVG nodes in poster, page ${s.h}px`;
  });
  await check('fonts actually load — blackletter, stencil, typewriter, mono, CJK 900', async () => {
    const f = await browser.evaluate(`(() => {
      const tests = [['900 24px "Noto Sans SC"', 'Noto Sans SC'], ['400 24px "UnifrakturMaguntia"', 'Unifraktur'], ['400 24px "Saira Stencil One"', 'Saira Stencil'], ['400 24px "Special Elite"', 'Special Elite'], ['700 16px "JetBrains Mono"', 'JetBrains Mono'], ['italic 600 24px "Cormorant Garamond"', 'Cormorant'], ['800 80px "Saira"', 'Saira']];
      return tests.map(([spec]) => ({ spec, ok: document.fonts.check(spec) })).concat([{ loaded: [...document.fonts].filter((x) => x.status === 'loaded').length }]);
    })()`);
    const faces = f.filter((x) => 'spec' in x);
    assert(faces.every((x) => x.ok), 'font check failed: ' + JSON.stringify(faces.filter((x) => !x.ok)));
    return `${faces.length} families active, ${f[f.length - 1].loaded} font faces loaded`;
  });

  section('Desktop — departure veil, internal routing & deep links');
  await check('external link shows the full-screen FEUERWERK departure veil before opening', async () => {
    const res = await browser.evaluate(`(async () => {
      const a = [...document.querySelectorAll('a[href^="https://github.com/passlife02"]')].find((x) => !x.closest('#tome') && !x.closest('[hidden]'));
      const orig = window.open; let opened = '';
      window.open = (u) => { opened = String(u); return { closed: false }; };
      a.click();
      const v = document.getElementById('veil');
      const during = { active: v.classList.contains('is-active'), aria: v.getAttribute('aria-hidden'), title: document.getElementById('veilTitle').textContent, code: document.getElementById('veilCode').textContent, dest: document.getElementById('veilDest').textContent };
      await new Promise((r) => setTimeout(r, 720));
      const leaving = { openArg: opened, expected: a.href };
      for (let i = 0; i < 40 && !v.classList.contains('is-out'); i++) await new Promise((r) => setTimeout(r, 70));
      const exited = { out: v.classList.contains('is-out'), stillActive: v.classList.contains('is-active') };
      for (let i = 0; i < 40 && v.classList.contains('is-active'); i++) await new Promise((r) => setTimeout(r, 70));
      window.open = orig;
      return { during, leaving, exited, final: { active: v.classList.contains('is-active'), hidden: v.getAttribute('aria-hidden') } };
    })()`);
    assert(res.during.active && res.during.aria === 'false' && res.during.title === 'GITHUB' && res.during.code === 'EXTERN // GH', 'departure veil did not show: ' + JSON.stringify(res));
    assert(res.leaving.openArg === res.leaving.expected, 'external target was not handed to window.open after veil');
    assert(res.exited.out && res.exited.stillActive, 'veil did not play its exit state: ' + JSON.stringify(res));
    assert(!res.final.active && res.final.hidden === 'true', 'veil did not clear after leaving');
    return 'veil → GITHUB / EXTERN // GH → target handed to browser → exit veil → cleared';
  });
  await check('internal nav route plays TRANSFER veil, updates hash, scroll and active nav', async () => {
    const during = await browser.evaluate(`(() => { document.querySelector('.primary-nav a[href="#warroom"]').click(); const v = document.getElementById('veil'); return { active: v.classList.contains('is-active'), title: document.getElementById('veilTitle').textContent, code: document.getElementById('veilCode').textContent }; })()`);
    assert(during.active && during.code.includes('03'), 'internal TRANSFER veil missing: ' + JSON.stringify(during));
    await sleep(1050);
    const s = await browser.evaluate(`(() => {
      const target = document.getElementById('warroom'); const top = target.getBoundingClientRect().top + scrollY;
      const active = [...document.querySelectorAll('.primary-nav a')].filter((a) => a.getAttribute('aria-current') === 'true' || a.classList.contains('is-active') || a.classList.contains('active')).map((a) => a.dataset.nav);
      return { hash: location.hash, scrollY, targetTop: top, active, veilOut: document.getElementById('veil').classList.contains('is-out') };
    })()`);
    assert(s.hash === '#warroom', 'hash did not update: ' + s.hash);
    assert(Math.abs(s.scrollY - (s.targetTop - 62)) < 130, `scroll did not land on warroom: ${s.scrollY} vs ${s.targetTop}`);
    assert(s.active.includes('warroom'), 'active nav not updated: ' + JSON.stringify(s.active));
    assert(s.veilOut, 'veil is not exiting');
    await sleep(700);
    return `hash=#warroom, active=${s.active.join(',')}`;
  });
  await check('deep link #armory on a fresh document lands on armory with correct active nav', async () => {
    await browser.goto(base + '?skipboot=1#armory');
    await sleep(350);
    const s = await browser.evaluate(`(() => {
      const top = document.getElementById('armory').getBoundingClientRect().top + scrollY;
      const active = [...document.querySelectorAll('.primary-nav a')].filter((a) => a.getAttribute('aria-current') === 'true' || a.classList.contains('is-active') || a.classList.contains('active')).map((a) => a.dataset.nav);
      return { top, scrollY, active, boot: document.getElementById('boot').classList.contains('is-done') };
    })()`);
    assert(Math.abs(s.scrollY - (s.top - 62)) < 130 && s.active.includes('armory') && s.boot, 'deep link state wrong: ' + JSON.stringify(s));
    await browser.evaluate('window.scrollTo(0,0)');
    await sleep(300);
    return `landed ${Math.round(s.scrollY)}px, active armory`;
  });
  await check('smooth scroll-through reveals every staged element without overflow', async () => {
    const s = await browser.scrollThrough();
    assert(s.revealed === s.total && s.total >= 13, `reveals ${s.revealed}/${s.total}`);
    assert(s.sw <= s.iw, `overflow after scroll: ${s.sw} > ${s.iw}`);
    return `${s.revealed}/${s.total} revealed, ${s.sw}px width`;
  });

  section('Desktop — armory state machine, modal & clipboard');
  await check('every roster entry swaps the tactical poster with distinct original SVG art', async () => {
    const expected = await browser.evaluate(`window.SITE_DATA.works.map((w) => ({ title: w.title, cn: w.cn }))`);
    const titles = [];
    const seenMarkup = new Set();
    for (let i = 0; i < expected.length; i++) {
      const s = await browser.evaluate(`(async () => {
        document.querySelector('#armoryRoster .roster-item[data-index="${i}"]').click();
        await new Promise((r) => setTimeout(r, 80));
        const art = document.getElementById('armoryArt');
        return { active: document.querySelector('#armoryRoster .roster-item.is-active')?.dataset.index, title: document.getElementById('apTitle').textContent, cn: document.getElementById('aiCn').textContent,
          svg: !!art?.querySelector('svg'), shapes: art ? art.querySelectorAll('svg *').length : 0,
          paper: document.getElementById('armoryPoster').className, live: document.getElementById('armoryLive')?.hidden !== false };
      })()`);
      assert(String(s.active) === String(i), `roster active index mismatch at ${i}`);
      assert(s.title === expected[i].title && s.cn === expected[i].cn, `title/cn mismatch at ${i}: ${s.title} / ${s.cn} vs ${JSON.stringify(expected[i])}`);
      assert(s.svg && s.shapes > 15, `poster art missing at ${i} (${s.shapes} shapes)`);
      titles.push(s.title); seenMarkup.add(await browser.evaluate(`document.getElementById('armoryArt').innerHTML.length + ':' + document.getElementById('armoryArt').innerHTML.slice(0,200)`));
    }
    assert(seenMarkup.size === expected.length, 'poster art did not change between entries');
    return `${expected.length}/7 titles + art variants switched`;
  });
  await check('armory opens the dossier modal with focus trap, stacked tags and Escape restore', async () => {
    await browser.evaluate(`document.querySelector('#armoryRoster .roster-item[data-index="0"]').click(); document.getElementById('armoryOpen').click();`);
    await sleep(260);
    let m = await browser.evaluate(`(() => { const t = document.getElementById('tome'), s = document.getElementById('tomeShell'); return {
      hidden: t.hidden, modal: document.body.classList.contains('modal-open'), role: s.getAttribute('role'), aria: s.getAttribute('aria-modal'),
      title: document.getElementById('tomeTitle').textContent, notes: document.querySelectorAll('#tomeNotes li').length, tags: document.querySelectorAll('#tomeStack span').length,
      links: document.querySelectorAll('#tomeActions a').length, focusInside: s.contains(document.activeElement), inert: document.getElementById('main').inert
    }; })()`);
    assert(!m.hidden && m.modal && m.role === 'dialog' && m.aria === 'true', 'modal did not open properly: ' + JSON.stringify(m));
    assert(m.notes >= 3 && m.tags >= 3 && m.links >= 2 && m.focusInside && m.inert, 'modal content/focus/inert incomplete: ' + JSON.stringify(m));
    const modalNotes = m.notes;
    await browser.screenshot('modal.png');
    await browser.evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))`);
    let modalClosed = false;
    for (let i = 0; i < 25; i++) {
      await sleep(80);
      if (await browser.evaluate(`document.getElementById('tome').hidden`)) { modalClosed = true; break; }
    }
    await sleep(50);
    m = await browser.evaluate(`({ hidden: document.getElementById('tome').hidden, modal: document.body.classList.contains('modal-open'), inert: document.getElementById('main').inert, focus: document.activeElement.id })`);
    assert(modalClosed && m.hidden && !m.modal && !m.inert && m.focus === 'armoryOpen', 'Escape did not restore modal state: ' + JSON.stringify(m));
    return `dialog role, ${modalNotes} notes, focus restored to #armoryOpen`;
  });
  await check('clipboard button writes passlife02 and reports success (or degrades with an explanatory toast)', async () => {
    const c = await browser.evaluate(`(async () => {
      document.getElementById('copyHandle').click();
      await new Promise((r) => setTimeout(r, 420));
      let clip = ''; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR:' + e.message; }
      return { toast: document.getElementById('afToast').textContent, shown: document.getElementById('afToast').classList.contains('is-show'), label: document.querySelector('#copyHandle span').textContent, clip };
    })()`);
    assert(c.shown, 'copy feedback toast not shown: ' + JSON.stringify(c));
    assert(c.label.includes('已复制') ? c.clip === 'passlife02' : c.toast.includes('复制失败'), 'copy result inconsistent: ' + JSON.stringify(c));
    return c.label.includes('已复制') ? 'clipboard = passlife02, label updated' : 'headless clipboard unavailable → graceful error toast';
  });
  await check('six-channel matrix: 2 connected, 4 honest pending placeholders, site tile spans mobile width', async () => {
    const s = await browser.evaluate(`(() => {
      const seals = [...document.querySelectorAll('#sealGrid .seal')];
      return { n: seals.length, linked: seals.filter((x) => x.classList.contains('is-linked')).length,
        pending: seals.filter((x) => x.classList.contains('is-unlinked') && !x.hasAttribute('href') && x.textContent.includes('待绑定')).length,
        rel: seals.filter((x) => x.target === '_blank').every((x) => /noopener/.test(x.rel)),
        web: !!document.querySelector('#sealGrid .seal-web'), count: document.getElementById('channelCount').textContent, note: document.querySelector('.seals-note').textContent.includes('不编造链接')
      };
    })()`);
    assert(s.n === 6 && s.linked === 2 && s.pending === 4 && s.rel && s.web && s.note && s.count === '02', 'channel matrix state wrong: ' + JSON.stringify(s));
    return '02 / 06 LINKED; 4 pending have no href';
  });

  section('Desktop — Lagekarte war room');
  await check('twenty map pins select their own dossier; Next auto-pans the strip', async () => {
    await browser.evaluate(`document.getElementById('warroom').scrollIntoView({block:'start'}); window.scrollBy(0,-70);`);
    await sleep(300);
    const a = await browser.evaluate(`(() => { const n = document.querySelector('#warNodes .wnode[data-index="8"]'); n.click(); return { count: document.getElementById('warCounter').textContent, title: document.getElementById('wpTitle').textContent, active: document.querySelector('.wnode.is-active')?.dataset.index, activeCount: document.querySelectorAll('.wnode.is-active').length }; })()`);
    assert(a.active === '8' && a.count === '09 / 20' && a.title !== 'automoth' && a.activeCount === 1, 'pin click did not select coordinate 09: ' + JSON.stringify(a));
    await browser.evaluate(`for (let i = 0; i < 8; i++) document.getElementById('warNext').click();`);
    await sleep(800);
    const b = await browser.evaluate(`(() => { const vp = document.getElementById('warViewport'); return { count: document.getElementById('warCounter').textContent, active: document.querySelector('.wnode.is-active')?.dataset.index, scrollLeft: vp.scrollLeft, sw: vp.scrollWidth, cw: vp.clientWidth, title: document.getElementById('wpTitle').textContent }; })()`);
    assert(b.active === '16' && b.count === '17 / 20' && b.sw > b.cw && b.scrollLeft > 0, 'Next / auto-pan failed: ' + JSON.stringify(b));
    await browser.evaluate(`document.getElementById('warPrev').click();`);
    await sleep(400);
    const c = await browser.evaluate(`({ count: document.getElementById('warCounter').textContent, active: document.querySelector('.wnode.is-active')?.dataset.index })`);
    assert(c.active === '15' && c.count === '16 / 20', 'Prev failed: ' + JSON.stringify(c));
    await browser.screenshot('warroom.png');
    return `pin 09 → Next ×8 → 17/20 (pan ${Math.round(b.scrollLeft)}px) → Prev 16/20`;
  });
  await check('war room panel "full briefing" opens the dossier modal from the map state', async () => {
    const expected = await browser.evaluate(`(() => { const p = window.AF_WARROOM.points[window.AF_WARROOM.index]; return { id: p.id, title: p.w.title, cn: p.w.cn, repo: p.w.repo, archive: p.archive }; })()`);
    assert(expected && expected.id, 'no matching record for active war-room coordinate: ' + JSON.stringify(expected));
    await browser.evaluate(`document.querySelector('#wpActions [data-open-work]').click()`);
    await sleep(280);
    const m = await browser.evaluate(`({ hidden: document.getElementById('tome').hidden, title: document.getElementById('tomeTitle').textContent, artTitle: document.getElementById('tomeArtTitle').textContent, links: Array.from(document.querySelectorAll('#tomeActions a')).map((a) => a.getAttribute('href')), hasArchiveArt: !!document.querySelector('#tomeArt .art-archive') })`);
    assert(!m.hidden && m.title === expected.cn && m.artTitle === expected.title.toUpperCase(), 'war room briefing did not open matching modal: ' + JSON.stringify({ expected, m }));
    assert(m.links.includes(expected.repo), 'archive dossier missing its repo link: ' + JSON.stringify(m));
    if (expected.archive) assert(m.hasArchiveArt, 'archive dossier missing its archive plate: ' + JSON.stringify(m));
    const focusInfo = await browser.evaluate(`({ active: document.activeElement.id || document.activeElement.tagName, inTome: document.getElementById('tomeShell').contains(document.activeElement) })`);
    await browser.evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))`);
    let closed = false;
    for (let i = 0; i < 25; i++) {
      await sleep(80);
      if (await browser.evaluate(`document.getElementById('tome').hidden`)) { closed = true; break; }
    }
    const closeState = await browser.evaluate(`({ hidden: document.getElementById('tome').hidden, modal: document.body.classList.contains('modal-open'), active: document.activeElement.id || document.activeElement.tagName })`);
    assert(closed && closeState.hidden && !closeState.modal, 'modal did not close after war-room launch: ' + JSON.stringify({ focusInfo, closeState }));
    return `opened dossier for ${m.title}`;
  });

  section('Desktop — final runtime hygiene & section screenshots');
  await check('no uncaught JS errors, failed requests or third-party runtime calls', async () => {
    assert(browser.errors.length === 0, browser.errors.slice(0, 4).join(' | '));
    const ext = await browser.evaluate(`performance.getEntriesByType('resource').map((e) => e.name).filter((n) => !n.startsWith(location.origin) && !n.startsWith('data:') && !n.startsWith('blob:'))`);
    assert(ext.length === 0, 'third-party requests: ' + ext.join(', '));
    return `0 errors, 0 external requests, ${(await browser.evaluate('performance.getEntriesByType("resource").length'))} local resources`;
  });
  await check('sound toggle + menu semantics expose ARIA state', async () => {
    const s = await browser.evaluate(`(() => { const b = document.getElementById('soundBtn'); const before = b.getAttribute('aria-pressed'); b.click(); const after = b.getAttribute('aria-pressed'); b.click(); return { before, after, label: b.getAttribute('aria-label'), menuExpanded: document.getElementById('menuBtn').getAttribute('aria-expanded') }; })()`);
    assert(s.before !== s.after && s.menuExpanded === 'false' && s.label, 'ARIA state not toggling: ' + JSON.stringify(s));
    return 'sound aria-pressed toggles; menu aria-expanded=false on desktop';
  });
  if (shotsDir) {
    await check('capture desktop screenshots for docs', async () => {
      await browser.evaluate(`document.getElementById('afToast')?.classList.remove('is-show'); window.scrollTo(0,0);`);
      await sleep(420);
      await browser.screenshot('hero.png');
      for (const [id, name] of [['dossier', 'dossier'], ['armory', 'armory'], ['warroom', 'warroom'], ['ledger', 'ledger'], ['dispatch', 'dispatch']]) {
        await browser.evaluate(`(() => { const el = document.getElementById('${id}'); window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - 62)); })()`);
        await sleep(380);
        await browser.screenshot(name + '.png');
      }
      await browser.scrollThrough();
      await sleep(450);
      await browser.screenshot('desktop-full.png', true);
      return 'hero, dossier, armory, warroom, ledger, dispatch, modal, desktop-full';
    });
  }

  section('Mobile — 390 × 844 touch layout & interactions');
  await browser.metrics(390, 844, true);
  await browser.goto(base + '?skipboot=1');
  await check('mobile layout has no horizontal overflow and renders every content block', async () => {
    const s = await browser.evaluate(`(() => { window.scrollTo(999, 0); const sx = window.scrollX; window.scrollTo(0, 0); return { sw: document.documentElement.scrollWidth, iw: innerWidth, sx, h: document.documentElement.scrollHeight, roster: document.querySelectorAll('.roster-item').length, warNodes: document.querySelectorAll('.wnode').length, led: document.querySelectorAll('.ledger-row').length, seals: document.querySelectorAll('#sealGrid .seal').length, menuBtn: getComputedStyle(document.getElementById('menuBtn')).display, navDisplay: getComputedStyle(document.querySelector('.primary-nav')).display }; })()`);
    assert(s.sw <= s.iw && s.sx === 0, `mobile overflow ${s.sw} > ${s.iw} / scrollX ${s.sx}`);
    assert(s.roster === 7 && s.warNodes === 20 && s.led === 13 && s.seals === 6 && s.menuBtn !== 'none' && s.navDisplay === 'none', 'mobile responsive state wrong: ' + JSON.stringify(s));
    return `${s.iw}px wide, ${s.h}px tall, desktop nav hidden / menu button visible`;
  });
  await check('mobile menu opens, traps the first link, closes on Escape and navigates via veil', async () => {
    await browser.evaluate(`document.getElementById('menuBtn').click()`);
    await sleep(160);
    let s = await browser.evaluate(`({ hidden: document.getElementById('afMenu').hidden, body: document.body.classList.contains('menu-open'), expanded: document.getElementById('menuBtn').getAttribute('aria-expanded'), focus: document.activeElement.closest('#afMenu') ? 'menu' : document.activeElement.id })`);
    assert(!s.hidden && s.body && s.expanded === 'true' && s.focus === 'menu', 'mobile menu did not open correctly: ' + JSON.stringify(s));
    await browser.screenshot('mobile-menu.png');
    await browser.key('Escape', 'Escape', 27);
    await sleep(130);
    s = await browser.evaluate(`({ hidden: document.getElementById('afMenu').hidden, expanded: document.getElementById('menuBtn').getAttribute('aria-expanded') })`);
    assert(s.hidden && s.expanded === 'false', 'Escape did not close mobile menu');
    await browser.evaluate(`document.getElementById('menuBtn').click()`);
    await sleep(130);
    await browser.evaluate(`document.querySelector('#afMenu a[href="#armory"]').click()`);
    await sleep(950);
    s = await browser.evaluate(`({ hash: location.hash, hidden: document.getElementById('afMenu').hidden, menuOpen: document.body.classList.contains('menu-open'), active: [...document.querySelectorAll('#afMenu a.is-active, .primary-nav a.is-active')].map((a) => a.dataset.nav), menuCurrent: document.querySelector('#afMenu a[aria-current="page"]')?.dataset.nav || '' })`);
    assert(s.hash === '#armory' && s.hidden && !s.menuOpen && s.active.includes('armory') && s.menuCurrent === 'armory', 'mobile menu navigation failed: ' + JSON.stringify(s));
    await sleep(800);
    return 'open → focus first link → Escape closes → tap 02 兵装库 → #armory';
  });
  await check('mobile armory: horizontal roster scroll works and the last work renders its own SVG', async () => {
    const s = await browser.evaluate(`(async () => {
      const r = document.getElementById('armoryRoster');
      const ro = { sw: r.scrollWidth, cw: r.clientWidth, ox: getComputedStyle(r).overflowX };
      document.querySelector('#armoryRoster .roster-item[data-index="6"]').click();
      await new Promise((res) => setTimeout(res, 100));
      const art = document.getElementById('armoryArt');
      return { ro, title: document.getElementById('apTitle').textContent, cn: document.getElementById('aiCn').textContent, active: document.querySelector('.roster-item.is-active')?.dataset.index, svg: !!art?.querySelector('svg'), shapes: art ? art.querySelectorAll('svg *').length : 0, sw: document.documentElement.scrollWidth, iw: innerWidth };
    })()`);
    assert(s.ro.sw > s.ro.cw && /auto|scroll/.test(s.ro.ox), 'roster is not horizontally scrollable: ' + JSON.stringify(s.ro));
    assert(s.active === '6' && s.title === 'adv-studio' && s.cn === 'ADV Studio' && s.svg && s.shapes > 15 && s.sw <= s.iw, 'mobile armory last card wrong: ' + JSON.stringify(s));
    return `roster ${s.ro.cw}/${s.ro.sw}px, last item "${s.title}" / ${s.cn}`;
  });
  await check('mobile war room: pins click, Next auto-pans, panel stays below the map', async () => {
    await browser.evaluate(`document.getElementById('warroom').scrollIntoView({block:'start'}); window.scrollBy(0,-60);`);
    await sleep(260);
    await browser.evaluate(`for (let i = 0; i < 8; i++) document.getElementById('warNext').click();`);
    await sleep(900);
    const s = await browser.evaluate(`(() => { const vp = document.getElementById('warViewport'), panel = document.getElementById('warPanel'), map = document.getElementById('warMap'); return { active: document.querySelector('.wnode.is-active')?.dataset.index, count: document.getElementById('warCounter').textContent, sl: vp.scrollLeft, sw: vp.scrollWidth, cw: vp.clientWidth, panelTop: Math.round(panel.getBoundingClientRect().top), mapBottom: Math.round(map.getBoundingClientRect().bottom), docSw: document.documentElement.scrollWidth, iw: innerWidth }; })()`);
    assert(s.active === '8' && s.count === '09 / 20' && s.sw > s.cw && s.sl > 0, 'mobile warroom state wrong: ' + JSON.stringify(s));
    assert(s.panelTop >= s.mapBottom - 6, 'mobile war panel is overlapping the map instead of stacking below');
    assert(s.docSw <= s.iw, 'mobile warroom overflow');
    await browser.screenshot('mobile-warroom.png');
    if (shotsDir) {
      await browser.evaluate(`AF_openWork('automoth')`);
      await sleep(380);
      await browser.screenshot('mobile-modal.png');
      await browser.evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))`);
      for (let i = 0; i < 25; i++) {
        await sleep(80);
        if (await browser.evaluate(`document.getElementById('tome').hidden`)) break;
      }
      await sleep(120);
    }
    return `Next ×8 → 09 / 20, pan ${Math.round(s.sl)}px, panel stacks under map`;
  });
  await check('mobile channel matrix: last site tile spans both columns and URL does not break', async () => {
    const s = await browser.evaluate(`(() => {
      const grid = document.getElementById('sealGrid'), seals = [...grid.querySelectorAll('.seal')], web = grid.querySelector('.seal-web');
      const gr = grid.getBoundingClientRect(), wr = web.getBoundingClientRect(); const strong = web.querySelector('.seal-main strong');
      return { cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length, webW: wr.width, gridW: gr.width, othersW: seals[0].getBoundingClientRect().width, overflow: strong.scrollWidth > strong.clientWidth + 1, text: strong.textContent, docSw: document.documentElement.scrollWidth, iw: innerWidth };
    })()`);
    assert(s.cols === 2 && s.webW > s.othersW * 1.6 && s.webW > s.gridW * 0.85, 'site tile not full-row on mobile: ' + JSON.stringify(s));
    assert(!s.overflow && /passlife02\.github\.io/.test(s.text) && s.docSw <= s.iw, 'mobile site URL clipped: ' + JSON.stringify(s));
    return `2-column grid, site tile ${Math.round(s.webW)}px of ${Math.round(s.gridW)}px`;
  });
  await check('mobile scroll-through reveals all staged blocks; screenshots captured', async () => {
    await browser.evaluate('window.scrollTo(0,0)');
    await sleep(280);
    await browser.screenshot('mobile-hero.png');
    const s = await browser.scrollThrough();
    assert(s.revealed === s.total && s.total >= 13 && s.sw <= s.iw, 'mobile reveal failed: ' + JSON.stringify(s));
    await browser.screenshot('mobile-full.png', true);
    return `${s.revealed}/${s.total} revealed`;
  });

  section('Responsive sweep, reduced motion & final console audit');
  for (const [w, h, mobile] of [[320, 740, true], [360, 800, true], [375, 812, true], [768, 1024, true], [1024, 768, false], [1920, 1080, false]]) {
    await check(`${w} × ${h}: no horizontal overflow, key blocks intact`, async () => {
      await browser.metrics(w, h, mobile);
      const s = await browser.evaluate(`({ sw: document.documentElement.scrollWidth, iw: innerWidth, roster: document.querySelectorAll('.roster-item').length, war: document.querySelectorAll('.wnode').length, ledger: document.querySelectorAll('.ledger-row').length, seals: document.querySelectorAll('.seal').length, sealWeb: document.querySelector('.seal-web')?.getBoundingClientRect().width || 0, gridW: getComputedStyle(document.getElementById('sealGrid')).gridTemplateColumns.split(' ').length })`);
      assert(s.sw <= s.iw, `${w}px overflow: ${s.sw} > ${s.iw}`);
      assert(s.roster === 7 && s.war === 20 && s.ledger === 13 && s.seals === 6, `content count changed at ${w}px`);
      assert(s.sealWeb > 0, 'seal-web missing');
      return `sw ${s.sw} / iw ${s.iw}, channel grid ${s.gridW} cols`;
    });
  }
  await browser.metrics(1440, 1000, false);
  await check('prefers-reduced-motion: skip boot and keep page fully usable', async () => {
    await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await browser.goto(base);
    const s = await browser.evaluate(`({ reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, ready: document.body.classList.contains('is-ready'), boot: document.getElementById('boot').classList.contains('is-done') && getComputedStyle(document.getElementById('boot')).visibility === 'hidden', war: document.getElementById('warNodes').children.length, anim: getComputedStyle(document.getElementById('heroPoster')).animationDuration })`);
    assert(s.reduce && s.ready && s.boot && s.war === 20, 'reduced-motion mode broken: ' + JSON.stringify(s));
    await browser.send('Emulation.setEmulatedMedia', { features: [] });
    await browser.evaluate('scrollTo(0,0)');
    await sleep(220);
    return `boot skipped, 20 pins rendered, CSS motion duration ${s.anim}`;
  });
  await check('final console + network audit is clean', async () => {
    assert(browser.errors.length === 0, browser.errors.slice(0, 5).join(' | '));
    return '0 uncaught errors / console errors';
  });
} finally {
  try { ws && ws.close(); } catch {}
  try { chrome && chrome.kill(); } catch {}
  try { await new Promise((resolve) => server.close(resolve)); } catch {}
  if (profileDir) { try { await fsp.rm(profileDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 150 }); } catch {} }
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${'='.repeat(66)}\n${results.length - failed.length} / ${results.length} checks passed` + (failed.length ? `, ${failed.length} FAILED` : ' — ALL GREEN'));
if (failed.length) {
  for (const f of failed) console.log(`  FAIL [${f.section}] ${f.name}: ${f.error}`);
  process.exit(1);
}
