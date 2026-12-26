#!/usr/bin/env node
/* Self-contained browser verification for the PASSLIFE02 homepage.
 * No dependencies. Requires Node 22+ and a local Chrome/Chromium binary.
 *
 *   node scripts/verify.mjs
 *   node scripts/verify.mjs --shots docs/screenshots
 *   CHROME_BIN=/path/to/chrome node scripts/verify.mjs
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const ROOT = path.resolve(import.meta.dirname, '..');
const argv = process.argv.slice(2);
const arg = {};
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
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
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
  const port = server.address().port;
  return { server, base: `http://127.0.0.1:${port}/` };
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
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Chrome/Chromium not found. Set CHROME_BIN to the browser executable.');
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
        if (!/favicon\\.ico/.test(p.entry.url || '')) this.errors.push('log: ' + p.entry.text + ' ' + (p.entry.url || ''));
      } else if (msg.method === 'Network.responseReceived') {
        if (p.response?.status >= 400 && p.response.url.startsWith(this.base)) {
          this.errors.push(`HTTP ${p.response.status}: ${p.response.url}`);
        }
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
    if (res.exceptionDetails) {
      throw new Error('page JS: ' + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
    }
    return res.result.value;
  }
  async waitFor(expression, timeout = 8000) {
    const until = Date.now() + timeout;
    let lastErr = null;
    while (Date.now() < until) {
      try { if (await this.evaluate(expression)) return; } catch (err) { lastErr = err; }
      await sleep(100);
    }
    throw new Error('waitFor timed out: ' + expression + (lastErr ? ' (' + lastErr.message + ')' : ''));
  }
  async ready() {
    await this.waitFor('document.readyState === "complete" && !!document.body && document.body.classList.contains("is-ready")', 10000);
    await this.evaluate('document.fonts.ready.then(() => true)');
    await sleep(1050);
  }
  async metrics(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
    await sleep(180);
  }
  async navigate(url) {
    this.base = new URL(url).origin + '/';
    await this.send('Page.navigate', { url });
    await this.ready();
  }
  async scrollThrough() {
    return this.evaluate(`(async () => {
      const step = Math.max(300, Math.floor(innerHeight * 0.7));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 130));
      }
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 320));
      for (const el of document.querySelectorAll('[data-reveal]:not(.is-visible)')) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 200));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 380));
      return document.querySelectorAll('[data-reveal].is-visible').length;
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
let currentSection = '';
function section(name) { currentSection = name; console.log('\n' + name); }
function assert(condition, message) { if (!condition) throw new Error(message); }
async function check(name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({ ok: true, section: currentSection, name });
    console.log(`  ✓ ${name}${detail ? ' — ' + detail : ''} (${Date.now() - started} ms)`);
  } catch (err) {
    results.push({ ok: false, section: currentSection, name, error: err.message });
    console.log(`  ✗ ${name} — ${err.message}`);
  }
}

const { server, base } = await startServer();
let chrome = null;
let ws = null;
let profileDir = null;
let browser = null;

try {
  section('Static delivery');
  await check('entry document + core local assets respond 200', async () => {
    const needed = [
      'index.html', 'assets/css/style.css', 'assets/css/overdrive.css', 'assets/css/field.css',
      'assets/js/content.js', 'assets/js/art.js', 'assets/js/app.js', 'assets/js/atlas.js',
      'assets/fonts/fonts.css', 'assets/fonts/barlow-condensed-800.woff2', 'assets/fonts/noto-sans-sc-900.woff2',
      'assets/fonts/saira-var.woff2', 'assets/fonts/Saira-OFL.txt',
      'assets/img/avatar.png', 'assets/img/favicon.svg', 'assets/img/topo-light.svg', 'assets/img/field-station.svg',
      'scripts/make-topo.mjs', 'assets/img/og-cover.png',
    ];
    for (const rel of needed) {
      const r = await fetch(new URL(rel, base));
      assert(r.status === 200, `${rel} returned ${r.status}`);
    }
    return `${needed.length} files`;
  });

  const chromePath = findChrome();
  const debugPort = await freePort();
  profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'passlife02-verify-'));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-background-networking', '--disable-sync', '--mute-audio',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profileDir}`, 'about:blank',
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {}
    if (!target) await sleep(120);
  }
  assert(target, 'headless Chrome did not expose a DevTools page target');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  browser = new Browser(ws);
  await browser.send('Page.enable');
  await browser.send('Runtime.enable');
  await browser.send('Network.enable');
  await browser.send('Log.enable');

  section('\nDesktop · content & structure');
  await browser.metrics(1440, 1000, false);
  await browser.navigate(base);
  const summary = await browser.evaluate(`(() => {
    const cards = [...document.querySelectorAll('.work-card')];
    return {
      title: document.title,
      lang: document.documentElement.lang,
      cards: cards.length,
      sizes: cards.map((c) => (c.className.match(/is-(wide|tall|compact)/) || [])[1]),
      archive: document.querySelectorAll('#archiveList .archive-row').length,
      modules: document.querySelectorAll('#modulesList .module').length,
      atlasNodes: document.querySelectorAll('#atlasNodes .atlas-node').length,
      atlasWorks: document.querySelectorAll('#atlasNodes .atlas-node.is-work').length,
      channels: document.querySelectorAll('#channelGrid .channel-card').length,
      linkedChannels: document.querySelectorAll('#channelGrid .channel-card.is-linked').length,
      pendingChannels: document.querySelectorAll('#channelGrid .channel-card.is-pending').length,
      stats: document.querySelectorAll('#heroStats .stat').length,
      principles: document.querySelectorAll('#principles .principle').length,
      moduleTotal: document.getElementById('moduleTotal').textContent,
      fontsStatus: document.fonts.status,
      fontFaces: [...document.fonts].map((f) => ({ family: f.family, weight: f.weight, status: f.status })),
      imagesOk: [...document.images].every((i) => i.complete && i.naturalWidth > 0),
      imageCount: document.images.length,
      revealTotal: document.querySelectorAll('[data-reveal]').length,
      revealVisible: document.querySelectorAll('[data-reveal].is-visible').length,
      bootHidden: document.getElementById('boot').hidden,
      loading: document.body.classList.contains('is-loading'),
      bodyReady: document.body.classList.contains('is-ready'),
      noJs: document.documentElement.classList.contains('no-js'),
    };
  })()`);
  await check('title, language and boot sequence settle correctly', async () => {
    assert(summary.title.includes('PASSLIFE02'), 'unexpected title: ' + summary.title);
    assert(summary.lang === 'zh-CN', 'lang is ' + summary.lang);
    assert(summary.bodyReady && !summary.loading && summary.bootHidden && !summary.noJs, 'boot/no-js state did not settle');
    return summary.title;
  });
  await check('rendered content counts match SITE_DATA', async () => {
    assert(summary.cards === 7, 'work cards: ' + summary.cards);
    assert(summary.archive === 13, 'archive rows: ' + summary.archive);
    assert(summary.modules === 5, 'modules: ' + summary.modules);
    assert(summary.atlasNodes === 20 && summary.atlasWorks === 7, `atlas nodes ${summary.atlasNodes}, works ${summary.atlasWorks}`);
    assert(summary.channels === 6 && summary.linkedChannels === 2 && summary.pendingChannels === 4, 'channel console counts changed');
    assert(summary.stats === 4, 'stats: ' + summary.stats);
    assert(summary.principles === 3, 'principles: ' + summary.principles);
    assert(summary.moduleTotal === '19', 'module total: ' + summary.moduleTotal);
    return '7 works · 13 archive · 20 atlas nodes · 6 channels · 5 modules · 4 stats';
  });
  await check('editorial grid sizes map to wide/tall/compact', async () => {
    assert(JSON.stringify(summary.sizes) === JSON.stringify(['wide', 'tall', 'compact', 'compact', 'compact', 'wide', 'tall']), 'sizes: ' + summary.sizes.join(','));
    return summary.sizes.join(' / ');
  });
  await check('all local fonts and the avatar load', async () => {
    assert(summary.fontsStatus === 'loaded', 'fonts status: ' + summary.fontsStatus);
    assert(summary.fontFaces.length === 8, 'font faces: ' + summary.fontFaces.length);
    assert(summary.fontFaces.every((f) => f.status === 'loaded'), 'not every face loaded: ' + JSON.stringify(summary.fontFaces));
    assert(summary.fontFaces.some((f) => /Saira/i.test(f.family)), 'Saira display face was not registered');
    assert(summary.imagesOk && summary.imageCount >= 1, 'avatar image failed');
    return '8 self-hosted faces (incl. Saira) + avatar';
  });
  await check('lightfield hero uses self-hosted topo and original vector station', async () => {
    const hero = await browser.evaluate(`(() => {
      const section = document.querySelector('.hero-field');
      const topo = document.querySelector('.hero-field .hero-topo');
      const img = document.querySelector('.hero-field .station-art img');
      const back = document.querySelector('.hero-field .hero-visual-back');
      const card = document.querySelector('.hero-field .station-card');
      const cs = getComputedStyle(card);
      return {
        bg: getComputedStyle(section).backgroundColor,
        topo: getComputedStyle(topo).backgroundImage,
        imgOk: !!img && img.complete && img.naturalWidth === 780 && img.naturalHeight === 640,
        imgSrc: img ? img.getAttribute('src') : '',
        backBg: getComputedStyle(back).backgroundColor,
        cardPad: cs.paddingTop + ' ' + cs.paddingRight + ' ' + cs.paddingBottom + ' ' + cs.paddingLeft,
        cardAspect: cs.aspectRatio,
        cardW: Math.round(card.getBoundingClientRect().width),
        cardH: Math.round(card.getBoundingClientRect().height),
      };
    })()`);
    assert(hero.bg === 'rgb(233, 232, 225)', 'hero is not lightfield paper: ' + hero.bg);
    assert(hero.topo.includes('topo-light.svg'), 'topographic texture missing: ' + hero.topo);
    assert(hero.imgOk && hero.imgSrc === 'assets/img/field-station.svg', 'original station SVG did not load: ' + JSON.stringify(hero));
    assert(hero.backBg === 'rgb(242, 238, 0)', 'signal-yellow backing plate missing: ' + hero.backBg);
    assert(hero.cardPad === '0px 0px 0px 0px', 'station card inherited outer padding: ' + hero.cardPad);
    assert(hero.cardAspect === 'auto', 'station card kept base aspect-ratio: ' + hero.cardAspect);
    assert(hero.cardW >= 560, 'desktop illustration too small: ' + hero.cardW);
    return `paper ${hero.bg} · topo + station ${hero.cardW}×${hero.cardH}`;
  });
  await check('atlas maps all 20 repositories and its controls update the dossier', async () => {
    const atlas = await browser.evaluate(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const host = document.getElementById('atlasNodes');
      const nodes = [...host.querySelectorAll('.atlas-node')];
      const out = { total: nodes.length, works: nodes.filter((n) => n.classList.contains('is-work')).length };
      const active = () => host.querySelector('.atlas-node.is-active');
      const snap = () => ({
        id: (active() || {}).getAttribute ? active().getAttribute('data-atlas-id') : '',
        progress: (document.getElementById('atlasProgress') || {}).textContent || '',
        title: (document.querySelector('#atlasDetail h3') || {}).textContent || '',
      });
      out.first = snap();
      document.getElementById('atlasNext').click(); await wait(130);
      out.next = { ...snap(), brief: !!document.querySelector('#atlasDetail .atlas-brief'), openers: document.querySelectorAll('#atlasDetail [data-atlas-open]').length, repoLinks: document.querySelectorAll('#atlasDetail a[target="_blank"][rel*="noopener"]').length };
      document.getElementById('atlasPrev').click(); await wait(130);
      out.back = snap();
      nodes[0].focus();
      nodes[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); await wait(130);
      out.key = { ...snap(), focused: document.activeElement === nodes[1] };
      nodes[nodes.length - 1].click(); await wait(150);
      out.last = { ...snap(), archive: nodes[nodes.length - 1].classList.contains('is-archive') };
      out.ids = nodes.map((n) => n.getAttribute('data-atlas-id'));
      return out;
    })()`);
    assert(atlas.total === 20 && atlas.works === 7, 'atlas node counts: ' + JSON.stringify(atlas));
    assert(atlas.first.progress === '01 / 20' && atlas.first.id === 'automoth', 'atlas did not start on automoth: ' + JSON.stringify(atlas.first));
    assert(atlas.next.id === 'ad-delivery-admin' && atlas.next.progress === '02 / 20' && atlas.next.brief && atlas.next.openers === 1 && atlas.next.repoLinks >= 1, 'next button did not advance dossier: ' + JSON.stringify(atlas.next));
    assert(atlas.back.id === atlas.first.id && atlas.back.progress === '01 / 20' && atlas.back.title === atlas.first.title, 'prev button did not return: ' + JSON.stringify(atlas.back));
    assert(atlas.key.id === atlas.next.id && atlas.key.focused, 'arrow key did not move the active node: ' + JSON.stringify(atlas.key));
    assert(atlas.last.progress === '20 / 20' && atlas.last.archive && atlas.last.id === 'clipchef', 'last atlas stop is not the final archive item: ' + JSON.stringify(atlas.last));
    assert(new Set(atlas.ids).size === 20, 'atlas contains duplicate coordinates');
    return `20 nodes · next/prev/keyboard/archive selection OK · ${atlas.first.title} → ${atlas.next.title}`;
  });
  await check('channel console exposes only honest links and marks pending channels', async () => {
    const channels = await browser.evaluate(`(() => {
      const cards = [...document.querySelectorAll('#channelGrid .channel-card')];
      return {
        cards: cards.length,
        linked: cards.filter((c) => c.classList.contains('is-linked')).map((c) => ({ tag: c.tagName, href: c.getAttribute('href'), blank: c.target === '_blank', rel: c.rel })),
        pending: cards.filter((c) => c.classList.contains('is-pending')).map((c) => ({ tag: c.tagName, href: c.getAttribute('href'), state: (c.querySelector('.channel-state') || {}).textContent || '' })),
        count: (document.getElementById('channelCount') || {}).textContent || '',
        total: (document.getElementById('channelTotal') || {}).textContent || '',
      };
    })()`);
    assert(channels.cards === 6 && channels.count === '02' && channels.total === '06', 'channel header incorrect: ' + JSON.stringify(channels));
    assert(channels.linked.length === 2 && channels.pending.length === 4, 'linked/pending counts: ' + JSON.stringify(channels));
    assert(channels.linked.every((c) => c.tag === 'A' && c.blank && /noopener/.test(c.rel) && (/^https:\/\/github\.com\/passlife02/.test(c.href) || /^https:\/\/passlife02\.github\.io/.test(c.href))), 'unexpected linked channel: ' + JSON.stringify(channels.linked));
    assert(channels.pending.every((c) => c.tag !== 'A' && !c.href && /待绑定/.test(c.state)), 'pending channel looks like a live link: ' + JSON.stringify(channels.pending));
    return '2 live links (GitHub + site) · 4 labelled pending channels · no invented profiles';
  });
  await check('all 20 repositories are linked once, with safe external links', async () => {
    const audit = await browser.evaluate(`(() => {
      const data = window.SITE_DATA;
      const anchors = [...document.querySelectorAll('a[href]')];
      const blank = anchors.filter((a) => a.target === '_blank');
      const badRel = blank.filter((a) => !(a.rel || '').split(/\\s+/).includes('noopener')).map((a) => a.href);
      const hashes = [...new Set(anchors.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('#')))];
      const missing = hashes.filter((h) => h.length > 1 && !document.getElementById(h.slice(1)));
      const repos = [...data.works.map((w) => w.repo), ...data.archive.map((r) => r.repo)];
      const live = data.works.filter((w) => w.live).map((w) => w.live);
      const rows = [...document.querySelectorAll('#archiveList .archive-row')];
      return {
        total: anchors.length,
        badRel,
        missing,
        repoCount: repos.length,
        uniqueRepos: new Set(repos).size,
        badRepo: repos.filter((u) => !/^https:\\/\\/github\\.com\\/passlife02\\/[A-Za-z0-9_.-]+$/.test(u)),
        live,
        archiveHrefs: rows.filter((a) => /^https:\\/\\/github\\.com\\/passlife02\\//.test(a.href)).length,
        archiveTargets: rows.filter((a) => a.target === '_blank').length,
      };
    })()`);
    assert(audit.repoCount === 20 && audit.uniqueRepos === 20, `repos ${audit.uniqueRepos}/${audit.repoCount}`);
    assert(audit.badRepo.length === 0, 'bad repo URLs: ' + audit.badRepo.join(', '));
    assert(audit.badRel.length === 0, 'target=_blank without noopener: ' + audit.badRel.join(', '));
    assert(audit.missing.length === 0, 'missing anchor targets: ' + audit.missing.join(', '));
    assert(audit.live.length === 2, 'live demos: ' + audit.live.length);
    assert(audit.archiveHrefs === 13 && audit.archiveTargets === 13, 'archive links incomplete');
    return `${audit.repoCount} unique repos · ${audit.total} anchors · 2 live demos`;
  });
  await check('page makes zero third-party requests', async () => {
    const resources = await browser.evaluate(`performance.getEntriesByType('resource').map((r) => r.name)`);
    const origin = new URL(base).origin;
    const external = resources.filter((u) => !u.startsWith(origin));
    assert(external.length === 0, 'external requests: ' + external.join(', '));
    assert(resources.some((u) => u.endsWith('.woff2')), 'no font files observed');
    return `${resources.length} same-origin resources`;
  });
  await check('no horizontal overflow from 1920 down to 480', async () => {
    const widths = [[1920, 1080], [1440, 1000], [1280, 800], [1024, 768], [820, 1180], [768, 1024], [600, 900], [480, 800]];
    for (const [w, h] of widths) {
      await browser.metrics(w, h, false);
      const m = await browser.evaluate('({ iw: innerWidth, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth })');
      assert(m.iw === w, `viewport ${w} reports ${m.iw}`);
      assert(m.sw <= m.cw + 1 && m.bw <= m.cw + 1, `width ${w}: scrollWidth ${m.sw}, body ${m.bw}, client ${m.cw}`);
    }
    await browser.metrics(1440, 1000, false);
    await sleep(200);
    return widths.map(([w]) => w).join(' / ');
  });
  await check('scroll-triggered reveals all activate', async () => {
    const visible = await browser.scrollThrough();
    assert(visible === summary.revealTotal, `revealed ${visible}/${summary.revealTotal}`);
    return `${visible}/${summary.revealTotal} reveals`;
  });
  await check('active navigation follows the current section', async () => {
    const active = await browser.evaluate(`(async () => {
      const el = document.getElementById('works');
      const y = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, y - innerHeight * 0.4);
      await new Promise((r) => setTimeout(r, 450));
      const bar = getComputedStyle(document.getElementById('scrollBar')).transform;
      const now = [...document.querySelectorAll('[data-nav].is-active')].map((a) => a.getAttribute('data-nav'));
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 250));
      return { now, bar };
    })()`);
    assert(active.now.includes('works'), 'active nav: ' + active.now.join(','));
    assert(active.bar !== 'none' && active.bar !== 'matrix(0, 0, 0, 1, 0, 0)', 'scroll progress bar did not move: ' + active.bar);
    return 'works highlighted · progress bar moves';
  });

  await browser.screenshot('desktop-hero.png');
  await browser.screenshot('desktop-full.png', true);

  section('\nDesktop · project dossier modal');
  const works = await browser.evaluate(`window.SITE_DATA.works.map((w) => ({ id: w.id, cn: w.cn, live: w.live || '', repo: w.repo }))`);
  for (let i = 0; i < works.length; i++) {
    const work = works[i];
    await check(`${work.id}: open, content, focus and close`, async () => {
      await browser.evaluate(`(() => {
        const card = document.querySelector('[data-work="${work.id}"]');
        card.scrollIntoView({ block: 'center' });
        card.focus({ preventScroll: true });
        return document.activeElement === card;
      })()`);
      await sleep(160);
      if (i === 1) {
        const opened = await browser.evaluate(`(() => {
          const card = document.querySelector('[data-work="${work.id}"]');
          card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
          return true;
        })()`);
        assert(opened, 'keyboard open failed');
      } else {
        await browser.evaluate(`document.querySelector('[data-work="${work.id}"]').click()`);
      }
      await sleep(520);
      const info = await browser.evaluate(`(() => {
        const modal = document.getElementById('workModal');
        const dialog = document.getElementById('modalDialog');
        const links = [...document.querySelectorAll('#modalBody .modal-actions a')];
        const active = document.activeElement;
        return {
          hidden: modal.hidden, open: modal.classList.contains('is-open'),
          bodyModal: document.body.classList.contains('modal-open'),
          title: document.getElementById('modalTitle')?.textContent,
          alias: document.querySelector('.modal-alias')?.textContent || '',
          links: links.map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href'), target: a.target, rel: a.rel })),
          svg: !!document.querySelector('#modalBody .modal-art svg'),
          focusInside: !!active && (active === dialog || dialog.contains(active)),
          role: dialog.getAttribute('role'), ariaModal: dialog.getAttribute('aria-modal'),
          bullets: document.querySelectorAll('#modalBody .modal-brief li').length,
        };
      })()`);
      assert(!info.hidden && info.open && info.bodyModal, 'modal did not open');
      assert(info.title === work.cn, `title ${info.title} != ${work.cn}`);
      assert(info.alias.includes(work.id) || info.alias.includes(work.no || ''), 'alias missing: ' + info.alias);
      assert(info.svg, 'modal illustration missing');
      assert(info.focusInside, 'focus did not move into dialog');
      assert(info.role === 'dialog' && info.ariaModal === 'true', 'dialog ARIA missing');
      assert(info.links.length === (work.live ? 2 : 1), 'unexpected action count: ' + info.links.length);
      for (const l of info.links) assert(l.target === '_blank' && (l.rel || '').includes('noopener'), 'unsafe modal link');
      const hrefs = info.links.map((l) => l.href);
      if (work.live) assert(hrefs.includes(work.live), 'missing live demo link');
      assert(hrefs.includes(work.repo), 'missing repo link');
      assert(info.bullets >= 3, 'notes are missing: ' + info.bullets);

      if (i === 0) {
        const trap = await browser.evaluate(`(() => {
          const dialog = document.getElementById('modalDialog');
          const f = [...dialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => !el.hidden && el.getClientRects().length > 0);
          f[f.length - 1].focus();
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
          const forward = document.activeElement === f[0];
          f[0].focus();
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
          const backward = document.activeElement === f[f.length - 1];
          return { forward, backward, count: f.length };
        })()`);
        assert(trap.forward && trap.backward, 'focus trap broken: ' + JSON.stringify(trap));
        await browser.screenshot('modal.png');
      }
      if (i === 0) {
        await browser.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`);
      } else if (i === 1) {
        await browser.evaluate(`document.getElementById('modalClose').click()`);
      } else if (i === 2) {
        await browser.evaluate(`document.querySelector('#workModal .modal-backdrop').click()`);
      } else {
        await browser.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`);
      }
      await sleep(480);
      const closed = await browser.evaluate(`(() => {
        const modal = document.getElementById('workModal');
        const card = document.querySelector('[data-work="${work.id}"]');
        return { hidden: modal.hidden, open: modal.classList.contains('is-open'), bodyModal: document.body.classList.contains('modal-open'), focusBack: document.activeElement === card };
      })()`);
      assert(closed.hidden && !closed.open && !closed.bodyModal, 'modal did not close: ' + JSON.stringify(closed));
      assert(closed.focusBack, 'focus was not restored to the card');
      return `${info.title} · ${info.bullets} notes · ${info.links.length} link(s)`;
    });
  }

  section('\nDesktop · copy handle');
  await check('trusted click copies the handle and shows toast', async () => {
    await browser.evaluate(`(() => { const el = document.getElementById('copyHandle'); const y = el.getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: y - innerHeight * 0.5, behavior: 'instant' }); })()`);
    await sleep(420);
    const rect = await browser.evaluate(`(() => { const r = document.getElementById('copyHandle').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
    await browser.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await browser.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await sleep(420);
    const state = await browser.evaluate(`({ label: document.querySelector('#copyHandle span').textContent, toast: document.getElementById('toast').textContent, show: document.getElementById('toast').classList.contains('is-show') })`);
    assert(state.show && /已复制/.test(state.toast), 'copy feedback missing: ' + JSON.stringify(state));
    assert(state.label === '已复制', 'button label: ' + state.label);
    return state.toast;
  });

  section('\nMobile · 390 × 844 (touch)');
  await browser.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await browser.metrics(390, 844, true);
  await browser.navigate(base + '?mobile=1');
  const mobile = await browser.evaluate(`(() => {
    const menu = document.getElementById('menuBtn');
    const nav = document.querySelector('.primary-nav');
    return {
      iw: innerWidth, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      menuDisplay: getComputedStyle(menu).display, navDisplay: getComputedStyle(nav).display,
      cards: document.querySelectorAll('.work-card').length, archive: document.querySelectorAll('.archive-row').length,
      atlasNodes: document.querySelectorAll('#atlasNodes .atlas-node').length,
      channels: document.querySelectorAll('#channelGrid .channel-card').length,
      atlasScroll: (() => { const s = document.getElementById('atlasScroll'); return s ? { sw: s.scrollWidth, cw: s.clientWidth, tab: s.tabIndex } : null; })(),
      trail: getComputedStyle(document.getElementById('trailCanvas')).display,
      bootHidden: document.getElementById('boot').hidden,
      ready: document.body.classList.contains('is-ready'),
    };
  })()`);
  await check('mobile layout switches to touch navigation without overflow', async () => {
    assert(mobile.iw === 390, 'innerWidth ' + mobile.iw);
    assert(mobile.sw <= mobile.cw + 1, `overflow ${mobile.sw} > ${mobile.cw}`);
    assert(mobile.menuDisplay !== 'none' && mobile.navDisplay === 'none', `menu=${mobile.menuDisplay} nav=${mobile.navDisplay}`);
    assert(mobile.cards === 7 && mobile.archive === 13, 'content missing on mobile');
    assert(mobile.atlasNodes === 20 && mobile.channels === 6, 'atlas or channel console missing on mobile');
    assert(mobile.atlasScroll && mobile.atlasScroll.sw >= mobile.atlasScroll.cw && mobile.atlasScroll.tab === 0, 'atlas should be an accessible horizontal map on mobile: ' + JSON.stringify(mobile.atlasScroll));
    assert(mobile.ready && mobile.bootHidden, 'mobile init incomplete');
    return `menu ${mobile.menuDisplay} · nav ${mobile.navDisplay} · trail ${mobile.trail}`;
  });
  await check('narrow phones 390 → 320 have no horizontal overflow', async () => {
    for (const [w, h] of [[390, 844], [375, 812], [360, 800], [320, 700]]) {
      await browser.metrics(w, h, true);
      const m = await browser.evaluate('({ iw: innerWidth, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth })');
      assert(m.sw <= m.cw + 1 && m.bw <= m.cw + 1, `width ${w}: sw=${m.sw}, bw=${m.bw}, cw=${m.cw}`);
    }
    await browser.metrics(390, 844, true);
    return '390 / 375 / 360 / 320';
  });
  await browser.screenshot('mobile-hero.png');
  await check('mobile scroll reveals all activate', async () => {
    const total = await browser.evaluate(`document.querySelectorAll('[data-reveal]').length`);
    const visible = await browser.scrollThrough();
    assert(visible === total, `revealed ${visible}/${total}`);
    return `${visible}/${total} reveals`;
  });
  await browser.screenshot('mobile-full.png', true);
  await check('mobile menu opens, traps initial focus, closes with Escape and restores focus', async () => {
    await browser.evaluate(`window.scrollTo(0, 0); document.getElementById('menuBtn').focus(); document.getElementById('menuBtn').click()`);
    await sleep(460);
    const opened = await browser.evaluate(`(() => {
      const menu = document.getElementById('mobileMenu'); const btn = document.getElementById('menuBtn');
      const first = menu.querySelector('a');
      return { hidden: menu.hidden, open: document.body.classList.contains('menu-open'), expanded: btn.getAttribute('aria-expanded'), label: btn.querySelector('.menu-text').textContent, firstFocused: document.activeElement === first };
    })()`);
    assert(!opened.hidden && opened.open && opened.expanded === 'true' && opened.label === 'CLOSE' && opened.firstFocused, 'menu did not open: ' + JSON.stringify(opened));
    await browser.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`);
    await sleep(520);
    const closed = await browser.evaluate(`(() => {
      const menu = document.getElementById('mobileMenu'); const btn = document.getElementById('menuBtn');
      return { hidden: menu.hidden, open: document.body.classList.contains('menu-open'), expanded: btn.getAttribute('aria-expanded'), label: btn.querySelector('.menu-text').textContent, focusBack: document.activeElement === btn };
    })()`);
    assert(closed.hidden && !closed.open && closed.expanded === 'false' && closed.label === 'MENU' && closed.focusBack, 'menu did not close cleanly: ' + JSON.stringify(closed));
    return 'open → Esc → focus returned';
  });
  await check('mobile menu link closes the menu and lands on #works', async () => {
    await browser.evaluate(`document.getElementById('menuBtn').click()`);
    await sleep(430);
    await browser.evaluate(`document.querySelector('#mobileMenu [data-menu-link][href="#works"]').click()`);
    await sleep(1400);
    const state = await browser.evaluate(`(() => {
      const r = document.getElementById('works').getBoundingClientRect();
      const menu = document.getElementById('mobileMenu');
      return { hash: location.hash, y: Math.round(scrollY), open: document.body.classList.contains('menu-open'), hidden: menu.hidden, top: Math.round(r.top), iw: innerWidth };
    })()`);
    assert(state.hash === '#works' && state.y > 500, 'did not scroll to works: ' + JSON.stringify(state));
    assert(!state.open && state.hidden, 'menu stayed open: ' + JSON.stringify(state));
    assert(state.top >= 30 && state.top <= 300, 'works heading is not under the header: top ' + state.top);
    return `scrollY ${state.y} · section top ${state.top}`;
  });
  await check('mobile modal fits the viewport and closes', async () => {
    await browser.evaluate(`document.querySelector('[data-work="automoth"]').scrollIntoView({ block: 'center' })`);
    await sleep(260);
    await browser.evaluate(`document.querySelector('[data-work="automoth"]').click()`);
    await sleep(650);
    const info = await browser.evaluate(`(() => {
      const modal = document.getElementById('workModal'); const d = document.getElementById('modalDialog'); const r = d.getBoundingClientRect();
      return { hidden: modal.hidden, open: modal.classList.contains('is-open'), title: document.getElementById('modalTitle')?.textContent, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, scrollable: d.scrollHeight >= d.clientHeight - 2, bodyModal: document.body.classList.contains('modal-open') };
    })()`);
    assert(!info.hidden && info.open && info.title === '正则夜航工作台', 'mobile modal did not open');
    assert(info.left >= 0 && info.right <= info.vw && info.top >= 0 && info.bottom <= info.vh, 'modal is outside viewport: ' + JSON.stringify(info));
    await browser.screenshot('mobile-modal.png');
    await browser.evaluate(`document.getElementById('modalClose').click()`);
    await sleep(480);
    const closed = await browser.evaluate(`({ hidden: document.getElementById('workModal').hidden, bodyModal: document.body.classList.contains('modal-open') })`);
    assert(closed.hidden && !closed.bodyModal, 'mobile modal did not close');
    return `dialog ${info.right - info.left}×${info.bottom - info.top} inside ${info.vw}×${info.vh} · scrollable ${info.scrollable}`;
  });

  section('\nReduced motion');
  await browser.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await browser.navigate(base + '?reduced=1');
  await check('honours prefers-reduced-motion', async () => {
    const state = await browser.evaluate(`(() => {
      const items = [...document.querySelectorAll('[data-reveal]')];
      return {
        ready: document.body.classList.contains('is-ready'), bootHidden: document.getElementById('boot').hidden,
        trail: getComputedStyle(document.getElementById('trailCanvas')).display,
        hiddenReveals: items.filter((el) => getComputedStyle(el).opacity !== '1').length,
        active: getComputedStyle(document.querySelector('.hero-title')).animationName || 'none',
      };
    })()`);
    assert(state.ready && state.bootHidden, 'boot not skipped: ' + JSON.stringify(state));
    assert(state.trail === 'none', 'trail still visible: ' + state.trail);
    assert(state.hiddenReveals === 0, `${state.hiddenReveals} reveal elements remain hidden`);
    return 'boot skipped · no trail · all content visible';
  });
  await check('reduced-motion modal closes instantly', async () => {
    await browser.evaluate(`document.querySelector('[data-work="kotoba"]').click()`);
    await sleep(160);
    const opened = await browser.evaluate(`!document.getElementById('workModal').hidden && document.getElementById('modalTitle')?.textContent`);
    assert(opened === '离线日语学习工作台' || String(opened).includes('离线'), 'modal did not open: ' + opened);
    await browser.evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))`);
    await sleep(90);
    const closed = await browser.evaluate(`document.getElementById('workModal').hidden && !document.body.classList.contains('modal-open')`);
    assert(closed, 'modal did not close instantly');
    return 'open → Esc → hidden in < 90 ms';
  });

  section('\nRuntime hygiene');
  await check('no page errors, console errors, failed local requests or forbidden requests', async () => {
    assert(browser.errors.length === 0, browser.errors.slice(0, 6).join(' | '));
    return '0 runtime errors';
  });
} catch (err) {
  console.error('\nFATAL: ' + (err && err.stack || err));
  results.push({ ok: false, section: currentSection, name: 'fatal harness error', error: String(err) });
} finally {
  try { if (ws) ws.close(); } catch {}
  try { if (chrome) chrome.kill(); } catch {}
  await sleep(220);
  try { if (profileDir) fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 4, retryDelay: 150 }); } catch {}
  await new Promise((resolve) => server.close(resolve));
}

const failed = results.filter((r) => !r.ok);
console.log('\n' + '─'.repeat(64));
console.log(`RESULT  ${results.length - failed.length} passed · ${failed.length} failed  (${results.length} checks)`);
if (failed.length) {
  for (const f of failed) console.log(`  FAIL  ${f.name}: ${f.error}`);
  process.exitCode = 1;
}
