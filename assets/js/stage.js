/*!
 * v8.0 — CINEMA STAGE
 * 三幕原画 / 光标视差 / 余烬画布 / 玻璃 HUD；无依赖、离线可用。
 */
(function () {
  'use strict';

  var hero = document.querySelector('.hero.od-stage');
  if (!hero) return;

  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduce = !!reduceMQ.matches;
  var viewport = hero.querySelector('.od-viewport');
  var plates = $$('.od-plate', hero);
  var dirs = $$('.od-dir', hero);
  var kanji = hero.querySelector('#odKanji');
  var ghost = hero.querySelector('#odGhost');
  var noEl = hero.querySelector('#odPlateNo');
  var capTitle = hero.querySelector('#odCapTitle');
  var capSub = hero.querySelector('#odCapSub');
  var ids = dirs.map(function (d) { return d.dataset.plate; });
  var current = hero.dataset.plate || ids[0] || 'keyvisual';
  var cutTimer = 0;
  var textTimer = 0;

  var PALETTES = {
    keyvisual: [[101, 230, 255], [243, 185, 53]],
    maddog: [[255, 77, 58], [243, 185, 53]],
    krieg: [[243, 185, 53], [101, 230, 255]]
  };

  function setPlate(id, animate) {
    if (!PALETTES[id]) id = 'keyvisual';
    var changed = id !== current;
    current = id;
    var dir = null;
    dirs.forEach(function (d) {
      var on = d.dataset.plate === id;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-selected', on ? 'true' : 'false');
      d.tabIndex = on ? 0 : -1;
      if (on) dir = d;
    });
    if (animate !== false && changed && !reduce) {
      hero.classList.add('is-swapping');
      viewport.classList.remove('is-cutting');
      void viewport.offsetWidth;
      viewport.classList.add('is-cutting');
      clearTimeout(cutTimer);
      clearTimeout(textTimer);
      cutTimer = setTimeout(function () { viewport.classList.remove('is-cutting'); }, 980);
      textTimer = setTimeout(function () { hero.classList.remove('is-swapping'); }, 440);
    }
    hero.dataset.plate = id;
    plates.forEach(function (p) { p.classList.toggle('is-active', p.dataset.plate === id); });
    if (dir) {
      if (kanji) kanji.textContent = dir.dataset.kanji || '';
      if (ghost) ghost.textContent = dir.dataset.ghost || '';
      if (noEl) noEl.textContent = dir.dataset.no || '';
      if (capTitle) capTitle.textContent = dir.dataset.title || '';
      if (capSub) capSub.textContent = dir.dataset.sub || '';
    }
  }

  dirs.forEach(function (dir) {
    dir.addEventListener('click', function () { setPlate(dir.dataset.plate, true); });
  });
  var btnWrap = hero.querySelector('.od-dir-btns');
  if (btnWrap) {
    btnWrap.addEventListener('keydown', function (e) {
      var key = e.key;
      var i = ids.indexOf(current);
      var next = -1;
      if (key === 'ArrowDown' || key === 'ArrowRight') next = (i + 1) % ids.length;
      else if (key === 'ArrowUp' || key === 'ArrowLeft') next = (i - 1 + ids.length) % ids.length;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = ids.length - 1;
      if (next < 0) return;
      e.preventDefault();
      e.stopPropagation();
      setPlate(ids[next], true);
      var on = dirs.filter(function (d) { return d.dataset.plate === ids[next]; })[0];
      if (on) on.focus();
    });
  }
  setPlate(current, false);

  /* ── cursor parallax ─────────────────────────────────────────── */
  var targetX = 0, targetY = 0, curX = 0, curY = 0, needParallax = false;
  var finePointer = window.matchMedia ? window.matchMedia('(pointer: fine)').matches : true;
  if (!reduce && finePointer && window.innerWidth > 760) {
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = viewport.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      needParallax = true;
    });
    hero.addEventListener('pointerleave', function () { targetX = 0; targetY = 0; needParallax = true; });
    (function parallaxLoop() {
      curX += (targetX - curX) * 0.085;
      curY += (targetY - curY) * 0.085;
      if (Math.abs(curX) < 0.001) curX = 0;
      if (Math.abs(curY) < 0.001) curY = 0;
      hero.style.setProperty('--mx', curX.toFixed(4));
      hero.style.setProperty('--my', curY.toFixed(4));
      requestAnimationFrame(parallaxLoop);
    })();
  }

  /* ── ember canvas ────────────────────────────────────────────── */
  var canvas = hero.querySelector('#odEmbers');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1, parts = [], raf = 0, last = 0, visible = true;
  var TAU = Math.PI * 2;

  function count() {
    var w = window.innerWidth;
    if (w <= 760) return 26;
    if (w <= 1100) return 40;
    return 56;
  }
  function spawn(p, fresh) {
    p = p || {};
    p.x = Math.random();
    p.y = fresh ? Math.random() : 1.04 + Math.random() * 0.1;
    p.r = 0.8 + Math.pow(Math.random(), 2) * 2.5;
    p.vy = 0.035 + Math.random() * 0.085;
    p.vx = (Math.random() - 0.5) * 0.045;
    p.wob = Math.random() * TAU;
    p.ws = 0.25 + Math.random() * 0.8;
    p.life = 0;
    p.max = 4.5 + Math.random() * 6;
    p.tone = Math.random() < 0.72 ? 0 : 1;
    p.streak = Math.random() < 0.2;
    return p;
  }
  function resize() {
    var r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    DPR = Math.min(1.6, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function ensure() {
    var n = count();
    while (parts.length < n) parts.push(spawn({}, true));
    if (parts.length > n) parts.length = n;
  }
  function draw() {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    var pal = PALETTES[current] || PALETTES.keyvisual;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var x = p.x * W + Math.sin(p.wob) * 5;
      var y = p.y * H;
      var phase = Math.min(1, p.life / 0.8, (p.max - p.life) / 1.2);
      var a = Math.max(0, phase) * (0.35 + 0.45 * Math.min(1, p.r / 2.2));
      var c = pal[p.tone];
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.arc(x, y, p.r * 3.4, 0, TAU);
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * 0.13).toFixed(3) + ')';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, TAU);
      ctx.fillStyle = 'rgba(' + (c[0] + 22 > 255 ? 255 : c[0] + 22) + ',' + Math.min(255, c[1] + 18) + ',' + Math.min(255, c[2] + 12) + ',' + Math.min(1, a + 0.18).toFixed(3) + ')';
      ctx.fill();
      if (p.streak) {
        ctx.beginPath();
        ctx.moveTo(x, y + p.r * 0.4);
        ctx.lineTo(x - p.vx * W * 22, y + p.r * 0.4 + p.vy * H * 16);
        ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a * 0.45).toFixed(3) + ')';
        ctx.lineWidth = Math.max(0.7, p.r * 0.45);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function tick(ts) {
    raf = 0;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    if (visible && !document.hidden && !reduce) {
      ensure();
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life += dt;
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(p.wob) * 0.012) * dt;
        p.wob += p.ws * dt;
        if (p.y < -0.05 || p.life > p.max || p.x < -0.05 || p.x > 1.05) {
          parts[i] = spawn(p, false);
        }
      }
      draw();
    }
    if (!document.hidden) raf = requestAnimationFrame(tick);
  }
  function start() {
    ensure();
    resize();
    if (reduce) { draw(); return; }
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  }
  window.addEventListener('resize', function () { resize(); ensure(); if (reduce) draw(); }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (ents) {
      visible = !!(ents[0] && ents[0].isIntersecting);
      if (visible && reduce) draw();
    }, { threshold: 0.01 }).observe(viewport);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !reduce && !raf) { last = 0; raf = requestAnimationFrame(tick); }
  });
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', function (e) { reduce = e.matches; if (reduce) { cancelAnimationFrame(raf); raf = 0; draw(); } else start(); });
  start();

  window.__odStage = {
    setPlate: function (id, animate) { setPlate(id, animate); },
    current: function () { return current; }
  };
})();
