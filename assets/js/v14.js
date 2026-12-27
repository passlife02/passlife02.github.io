/* PASSLIFE // 02 — v14 CORE / MAD DOG
   Procedural power-on flash → rainbow MAD DOG sigil loader → click anywhere to enter.
   Keeps the 7-card layered orbit, work glints, and active section rail from lab.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var body = document.body, docEl = document.documentElement;
  var boot = $('#boot14'), page = $('#page'), hero = $('.v13-hero');
  var state = boot ? boot.dataset.state : 'done';
  var progress = 0;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var skipPre = docEl.classList.contains('skip-pre');
  var reduced = reduceMotion || skipPre;

  function revealHero() {
    if (hero) hero.classList.add('v14-revealed');
  }

  function setActive(id) {
    body.classList.toggle('vhero-in-view', id === 'home');
    $$('.vm-nav a').forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + id); });
    $$('.v-rail-l [data-rail-link]').forEach(function (a) { a.classList.toggle('is-on', a.dataset.railLink === id); });
    $$('.vrail-dots [data-rail-dot]').forEach(function (d) { d.classList.toggle('is-on', d.dataset.railDot === id); });
  }
  function setupNav() {
    var sections = ['home', 'work', 'atlas', 'capabilities', 'contact'];
    function activeFromScroll() {
      var line = innerHeight * .36, current = 'home';
      sections.forEach(function (id) { var el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) current = id; });
      setActive(current);
    }
    window.addEventListener('scroll', activeFromScroll, { passive: true });
    window.addEventListener('resize', activeFromScroll);
    $$('.vm-nav a, .v-rail-l [data-rail-link]').forEach(function (a) {
      a.addEventListener('click', function () {
        var id = (a.dataset.railLink || a.getAttribute('href') || '').replace('#', '');
        if (id) setActive(id);
      });
    });
    activeFromScroll();
  }
  function setupHeroLayers() {
    if (!hero || reduceMotion) return;
    var wheel = $('#heroOrbit'), raf = 0, nx = 0, ny = 0;
    function apply() {
      raf = 0;
      hero.style.setProperty('--mx', nx.toFixed(3));
      hero.style.setProperty('--my', ny.toFixed(3));
      if (wheel && !wheel.classList.contains('is-dragging')) wheel.style.setProperty('--tiltx', nx.toFixed(3));
      hero.classList.add('has-parallax');
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
      ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () { nx = 0; ny = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }
  function setupWork() {
    var grid = $('#workGrid'), filter = $('#workFilter');
    function prepare() { $$('.work-card', grid).forEach(function (c, i) { c.style.setProperty('--i', String(i)); }); }
    if (grid) {
      prepare();
      if ('MutationObserver' in window) new MutationObserver(prepare).observe(grid, { childList: true });
      grid.addEventListener('pointermove', function (e) {
        var c = e.target.closest('.work-card'); if (!c) return;
        var r = c.getBoundingClientRect();
        c.style.setProperty('--wx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        c.style.setProperty('--wy', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      });
    }
    if (filter) filter.addEventListener('click', function (e) {
      if (!e.target.closest('.wf-btn') || !grid) return;
      setTimeout(function () { prepare(); grid.classList.remove('is-filtering'); void grid.offsetWidth; grid.classList.add('is-filtering'); }, 12);
    });
  }

  setupNav();
  setupHeroLayers();
  setupWork();
  revealHero();

  if (!boot) return;

  /* ── direct / reduced-motion path: lab.js already ran skipPreload(); no gate ── */
  if (reduced) {
    boot.hidden = true;
    body.classList.remove('is-loading');
    body.classList.add('entered');
    if (page) page.inert = false;
    return;
  }

  /* ── gate: flash (0.92s) → procedural loader (2.35s) → wait for click ── */
  if (page) page.inert = true;
  var pctEl = $('#b14pct'), barEl = $('#b14bar'), noteEl = $('#b14note'), phaseEl = $('#b14Phase'), goEl = $('.b14-go');
  var bars = [$('#b14cpu'), $('#b14gpu'), $('#b14mem'), $('#b14rgb')];
  var vals = [$('#b14cpuV'), $('#b14gpuV'), $('#b14memV'), $('#b14rgbV')];
  var start = 0, raf = 0, readyTimer = 0, waitStart = 0;
  var FLASH = 920, LOAD = 2350;

  function clamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function setBar(el, v) { if (el) el.style.width = Math.max(0, Math.min(100, v)).toFixed(1) + '%'; }
  function paint(v) {
    progress = v;
    if (pctEl) pctEl.textContent = String(v).padStart(2, '0');
    setBar(barEl, v);
    var jitter = [0, 4, -2, 6];
    for (var i = 0; i < bars.length; i++) {
      var x = clamp(Math.min(100, v * [0.83, 1.03, 0.91, 1.6][i] + Math.sin(v * 0.3 + i) * [3, 5, 2, 12][i] + jitter[i]));
      setBar(bars[i], Math.min(100, x));
      if (vals[i]) vals[i].textContent = String(x).padStart(2, '0');
    }
    if (noteEl) noteEl.textContent = v < 22 ? 'COLD START // 01' : v < 48 ? 'LOADING KERNEL // 02' : v < 74 ? 'LINKING 20 COORDS // 03' : v < 100 ? 'FINALIZING CORE // 04' : 'READY // AWAITING TOUCH';
    if (phaseEl) phaseEl.textContent = v < 100 ? 'LOADING' : 'READY — CLICK ANYWHERE';
  }
  function labReady() { try { return !!(window.__lab && window.__lab.state && window.__lab.state.ready); } catch (e) { return false; } }
  function becomeReady() {
    if (state !== 'loading') return;
    state = 'ready'; boot.dataset.state = 'ready'; paint(100);
    if (goEl) goEl.setAttribute('aria-hidden', 'false');
    try { boot.dispatchEvent(new CustomEvent('boot14:ready', { bubbles: true })); } catch (e) {}
  }
  function tick(now) {
    raf = 0;
    if (state !== 'loading') return;
    var p = Math.min(1, (now - start) / LOAD);
    var eased = 1 - Math.pow(1 - p, 2.4);
    if (p < 1) { paint(clamp(eased * 100)); raf = requestAnimationFrame(tick); return; }
    if (labReady()) { becomeReady(); return; }
    // lab.js is still preparing the dossier data: hold at 99 until it can really enter.
    paint(99);
    if (noteEl) noteEl.textContent = 'FINALIZING CORE // 04';
    if (phaseEl) phaseEl.textContent = 'FINALIZING';
    readyTimer = setTimeout(function () { raf = requestAnimationFrame(tick); }, 70);
  }
  function beginLoader() {
    if (state !== 'loading') return;
    boot.dataset.phase = 'loader';
    waitStart = start = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function enter() {
    if (state !== 'ready') return;
    state = 'entering'; boot.dataset.state = 'entering';
    boot.classList.add('is-leaving');
    if (goEl) goEl.setAttribute('aria-hidden', 'true');
    // lab.js's enterSite() removes is-loading, unlocks #page, builds the orbit, starts the score.
    var entered = false;
    try { if (window.__lab && window.__lab.state.ready && window.__lab.enter) { window.__lab.enter(); entered = true; } } catch (e) {}
    if (!entered) { body.classList.remove('is-loading'); body.classList.add('entered'); if (page) page.inert = false; }
    if (window.scrollY) window.scrollTo(0, 0);
    revealHero();
    setActive('home');
    setTimeout(function () { boot.hidden = true; boot.dataset.phase = 'done'; boot.dataset.state = 'done'; state = 'done'; }, 690);
  }

  boot.addEventListener('pointerdown', function (e) {
    if (state !== 'ready') return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    enter();
  }, true);
  boot.addEventListener('click', function (e) {
    if (state === 'ready') { e.preventDefault(); enter(); }
  });
  window.addEventListener('keydown', function (e) {
    if (state === 'ready' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enter(); }
  }, true);

  paint(0);
  boot.dataset.phase = 'flash';
  setTimeout(beginLoader, FLASH);

  // expose a read-only debug snapshot for verification / archive tooling
  window.__v14 = {
    get state() { return { state: state, phase: boot.dataset.phase, pct: Math.round(progress), flashDone: boot.dataset.phase !== 'flash', labReady: labReady(), music: !!($('#bgm') && !$('#bgm').paused) }; },
    enter: enter
  };
})();
