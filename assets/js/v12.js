/* PASSLIFE // 02 — v12 editorial layer
   Auto-entering loader, gesture-triggered BGM, pointer response, active rails, filter motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pre = $('#preload'), enter = $('#preEnter'), hint = $('#preHint');

  /* Loader: wait for the lab.js progress loop to finish, then enter automatically. No visible button. */
  var armed = false;
  function watchGate() {
    if (!pre) return;
    if (pre.dataset.state === 'ready' && !armed) {
      armed = true;
      if (hint) hint.textContent = 'ARCHIVE READY // 自动进入';
      setTimeout(function () { if (enter && !enter.disabled) enter.click(); }, reduce ? 120 : 620);
    }
    if (!pre.hidden && !armed) requestAnimationFrame(watchGate);
  }
  if (pre && !document.documentElement.classList.contains('skip-pre')) requestAnimationFrame(watchGate);

  /* Audio: browsers need a gesture. After auto entry, the first pointer / wheel / key starts the score. */
  function tryMusic() {
    var bgm = $('#bgm'); if (!bgm || !bgm.paused) return;
    if (!document.body.classList.contains('entered')) return;
    try { if (localStorage.getItem('passlife02:music') === 'off') return; } catch (e) {}
    var p = bgm.play(); if (p && p.catch) p.catch(function () {});
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, tryMusic, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tryMusic(); });

  /* Hero image: restrained pointer parallax. No control is placed on top of the painting. */
  var hero = $('.vhero'), art = $('.vhero-art');
  if (hero && art && !reduce) {
    var raf = 0, nx = 0, ny = 0;
    function apply() {
      raf = 0; art.style.setProperty('--px', nx.toFixed(3)); art.style.setProperty('--py', ny.toFixed(3));
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
      ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', function () { nx = 0; ny = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }

  /* openLatest fallback when the v10 orbit is no longer mounted. */
  var latest = $('#openLatest');
  if (latest && !$('#heroOrbit')) latest.addEventListener('click', function () { if (window.__lab && window.__lab.openFolio) window.__lab.openFolio('automoth'); });

  /* Work cards: per-card stagger + pointer-tracked ink glint. WorkGrid is injected by lab.js at enter. */
  var grid = $('#workGrid');
  function prepareCards() {
    if (!grid) return;
    var cards = $$('.work-card', grid);
    if (!cards.length) return;
    cards.forEach(function (c, i) { c.style.setProperty('--i', i); });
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
    setTimeout(function () {
      prepareCards(); grid.classList.remove('is-filtering'); void grid.offsetWidth; grid.classList.add('is-filtering');
    }, 12);
  });

  /* Active navigation: masthead links, rail links and right-hand gauge. */
  var sections = ['home', 'work', 'atlas', 'capabilities', 'contact'];
  function setActive(id) {
    document.body.classList.toggle('vhero-in-view', id === 'home');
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
