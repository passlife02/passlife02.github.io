/* PASSLIFE // 02 — v13 MAD DOG PROTOCOL
   Gesture gate (click anywhere after ready), layered wheel hero, new score, rails + filter motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pre = $('#preload'), enter = $('#preEnter'), hint = $('#preHint');
  var body = document.body;

  /* ── Gate: lab.js runs the progress. After READY, any click/tap/key enters. ── */
  function gateIsReady() { return !!(pre && pre.dataset.state === 'ready' && !pre.hidden && !body.classList.contains('entered')); }
  function enterFromGesture() {
    if (!gateIsReady()) return;
    gateIsReady.used = true;
    try { localStorage.removeItem('passlife02:music'); } catch (e) {}
    if (enter && !enter.disabled) enter.click();
    setTimeout(function () {
      var bgm = $('#bgm'), snd = $('#soundBtn');
      if (bgm && bgm.paused && snd) snd.click();
    }, 110);
  }
  if (pre) {
    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (pre.dataset.state === 'ready') {
          body.classList.add('gate-ready');
          var note = $('.sg-logrow em'); if (note) note.textContent = 'LINK READY // 全屏任意处点击进入';
          if (hint) hint.textContent = 'LINK READY';
        }
      }).observe(pre, { attributes: true, attributeFilter: ['data-state'] });
    }
    pre.addEventListener('pointerdown', function (e) {
      if (!gateIsReady()) return;
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      enterFromGesture();
    }, true);
    // Programmatic .click()/Enter key fallback (pointerdown is preferred for real taps).
    pre.addEventListener('click', function (e) { if (gateIsReady()) { e.preventDefault(); enterFromGesture(); } });
  }
  window.addEventListener('keydown', function (e) {
    if (gateIsReady() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); enterFromGesture(); }
  }, true);

  /* ── Music: a deliberate click/tap/wheel after entry also (re)starts the score. ── */
  function tryMusic() {
    if (!body.classList.contains('entered')) return;
    var bgm = $('#bgm'); if (!bgm || !bgm.paused) return;
    try { if (localStorage.getItem('passlife02:music') === 'off') return; } catch (e) {}
    var p = bgm.play(); if (p && p.catch) p.catch(function () {});
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, tryMusic, { capture: false, passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tryMusic(); });

  /* ── Hero: pointer parallax across layered planes + 3D tilt of the wheel. ── */
  var hero = $('.v13-hero'), wheel = $('#heroOrbit');
  if (hero && !reduce) {
    var raf = 0, nx = 0, ny = 0;
    function applyHero() {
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
      if (!raf) raf = requestAnimationFrame(applyHero);
    });
    hero.addEventListener('pointerleave', function () { nx = 0; ny = 0; if (!raf) raf = requestAnimationFrame(applyHero); });
  }

  /* ── Work grid: card stagger and pointer-tracked glint. ── */
  var grid = $('#workGrid');
  function prepareCards() {
    var cards = $$('.work-card', grid); cards.forEach(function (c, i) { c.style.setProperty('--i', i); });
  }
  if (grid) {
    prepareCards();
    if ('MutationObserver' in window) new MutationObserver(prepareCards).observe(grid, { childList: true });
    grid.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.work-card'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--wx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
      c.style.setProperty('--wy', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
    });
  }
  var filter = $('#workFilter');
  if (filter) filter.addEventListener('click', function (e) {
    if (!e.target.closest('.wf-btn') || !grid) return;
    setTimeout(function () { prepareCards(); grid.classList.remove('is-filtering'); void grid.offsetWidth; grid.classList.add('is-filtering'); }, 12);
  });

  /* ── Active navigation: masthead, rail and progress dots. ── */
  var sections = ['home', 'work', 'atlas', 'capabilities', 'contact'];
  function setActive(id) {
    body.classList.toggle('vhero-in-view', id === 'home');
    $$('.vm-nav a').forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + id); });
    $$('.v-rail-l [data-rail-link]').forEach(function (a) { a.classList.toggle('is-on', a.dataset.railLink === id); });
    $$('.vrail-dots [data-rail-dot]').forEach(function (d) { d.classList.toggle('is-on', d.dataset.railDot === id); });
  }
  if ('IntersectionObserver' in window) {
    var vis = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { vis[en.target.id] = en.isIntersecting; });
      var current = sections.filter(function (id) { return vis[id]; })[0];
      if (current) setActive(current);
    }, { rootMargin: '-36% 0px -56% 0px', threshold: 0 });
    sections.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
  $$('.vm-nav a, .v-rail-l [data-rail-link]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = (a.dataset.railLink || a.getAttribute('href') || '').replace('#', '');
      if (id) setActive(id);
    });
  });
  setActive('home');
})();
