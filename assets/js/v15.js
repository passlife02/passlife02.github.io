/* PASSLIFE // 02 — v15 PRTS / MAD DOG
   Image flashes → full-bleed Tanya loading archive → text-only “click anywhere” gate.
   The 7-card orbit, work filters and section tracking continue to come from lab.js. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var body = document.body, docEl = document.documentElement;
  var boot = $('#boot15'), page = $('#page'), hero = $('.v13-hero');
  var state = boot ? boot.dataset.state : 'done';
  var progress = 0;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var skipPre = docEl.classList.contains('skip-pre');
  var reduced = reduceMotion || skipPre;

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
    activeFromScroll();
  }
  function setupHeroLayers() {
    if (!hero || reduceMotion) return;
    if (!hero.querySelector('.v15-hero-art')) {
      var art = document.createElement('img');
      art.className = 'v15-hero-art';
      art.src = 'assets/img/gen/mad-dog-boot.webp';
      art.alt = '';
      art.setAttribute('aria-hidden', 'true');
      hero.insertBefore(art, hero.firstChild);
    }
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

  if (!boot) return;

  /* direct / reduced-motion path: lab.js already ran skipPreload(); no gate */
  if (reduced) {
    boot.hidden = true;
    body.classList.remove('is-loading');
    body.classList.add('entered');
    if (page) page.inert = false;
    return;
  }

  if (page) page.inert = true;
  var pctEl = $('#b15pct'), barEl = $('#b15bar'), noteEl = $('#b15note'), phaseEl = $('#b15phase');
  var start = 0, raf = 0, holdTimer = 0;
  var FLASH = 2300, LOAD = 1850;

  function clamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function labReady() { try { return !!(window.__lab && window.__lab.state && window.__lab.state.ready); } catch (e) { return false; } }
  function paint(v) {
    progress = v;
    if (pctEl) pctEl.textContent = String(v).padStart(2, '0');
    if (barEl) barEl.style.width = Math.max(0, Math.min(100, v)).toFixed(1) + '%';
    if (noteEl) noteEl.textContent = v < 22 ? 'SYNCING SIGNAL // 01' : v < 48 ? 'READING 20 COORDINATES // 02' : v < 74 ? 'DECRYPTING SPECIMEN 00 // 03' : v < 100 ? 'FINALIZING ARCHIVE // 04' : 'LINK ESTABLISHED // AWAITING TOUCH';
    if (phaseEl) phaseEl.textContent = v < 100 ? 'LOADING' : 'READY';
  }
  function becomeReady() {
    if (state !== 'loading') return;
    state = 'ready'; boot.dataset.state = 'ready'; paint(100);
    try { boot.dispatchEvent(new CustomEvent('boot15:ready', { bubbles: true })); } catch (e) {}
  }
  function tick(now) {
    raf = 0;
    if (state !== 'loading') return;
    var p = Math.min(1, (now - start) / LOAD);
    var eased = 1 - Math.pow(1 - p, 2.2);
    if (p < 1) { paint(clamp(eased * 100)); raf = requestAnimationFrame(tick); return; }
    if (labReady()) { becomeReady(); return; }
    paint(99);
    if (noteEl) noteEl.textContent = 'FINALIZING ARCHIVE // 04';
    if (phaseEl) phaseEl.textContent = 'FINALIZING';
    holdTimer = setTimeout(function () { raf = requestAnimationFrame(tick); }, 70);
  }
  function beginLoader() {
    if (state !== 'loading') return;
    boot.dataset.phase = 'loader';
    start = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function enter() {
    if (state !== 'ready') return;
    state = 'entering'; boot.dataset.state = 'entering';
    boot.classList.add('is-leaving');
    var entered = false;
    try { if (window.__lab && window.__lab.state.ready && window.__lab.enter) { window.__lab.enter(); entered = true; } } catch (e) {}
    if (!entered) { body.classList.remove('is-loading'); body.classList.add('entered'); if (page) page.inert = false; }
    if (window.scrollY) window.scrollTo(0, 0);
    setActive('home');
    setTimeout(function () { boot.hidden = true; boot.dataset.phase = 'done'; boot.dataset.state = 'done'; state = 'done'; }, 560);
  }

  boot.addEventListener('pointerdown', function (e) {
    if (state !== 'ready') return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    enter();
  }, true);
  boot.addEventListener('click', function (e) { if (state === 'ready') { e.preventDefault(); enter(); } }, true);
  window.addEventListener('keydown', function (e) {
    if (state === 'ready' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enter(); }
  }, true);
  boot.addEventListener('pointermove', function (e) {
    if (reduceMotion) return;
    var r = boot.getBoundingClientRect();
    boot.style.setProperty('--bx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
    boot.style.setProperty('--by', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
  }, { passive: true });

  paint(0);
  boot.dataset.phase = 'flash';
  setTimeout(beginLoader, FLASH);

  window.__v15 = {
    get state() { return { state: state, phase: boot.dataset.phase, pct: Math.round(progress), flashDone: boot.dataset.phase !== 'flash', labReady: labReady(), music: !!($('#bgm') && !$('#bgm').paused) }; },
    enter: enter
  };
})();
