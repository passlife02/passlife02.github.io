/* PASSLIFE // 02 — v22 pointer embers
   A lightweight full-viewport canvas: warm sparks follow the pointer, with
   occasional cyan/red flecks, and a short burst on pointerdown. No fake cursor. */
(function () {
  'use strict';
  var d = document, w = window, b = d.body;
  var reduce = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = { enabled: !reduce, count: 0, total: 0, lastColor: '' };
  w.__v22 = state;
  if (reduce) return;

  var c = d.createElement('canvas');
  c.id = 'cursorEmbers';
  c.setAttribute('aria-hidden', 'true');
  b.appendChild(c);
  var ctx = c.getContext('2d');
  var W = w.innerWidth || 1440, H = w.innerHeight || 900;
  var dpr = Math.min(w.devicePixelRatio || 1, 2);

  function resize() {
    W = w.innerWidth || 1440; H = w.innerHeight || 900;
    dpr = Math.min(w.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.round(W * dpr));
    c.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  w.addEventListener('resize', resize, { passive: true });

  var P = [], lastX = null, lastY = null, raf = 0;
  var WARM = ['#ffb347', '#ffc76b', '#ff8a3d', '#ffd27a'];
  var HOT = ['#ff5a47', '#ff4f6d'];
  var COOL = ['#18d1ff', '#73e7ff'];
  var hotSel = 'a,button,.work-card,.orbit-card,.vcap-tab,.chan,.wf-btn,.copy-btn,.hw-card,.hstat,.dock a,.dock button';
  var MAX = 260;

  function gate() {
    var boot = d.getElementById('boot15');
    return !boot || boot.hidden;
  }

  function add(x0, y0, vx, vy, size, life, color, kind) {
    if (P.length >= MAX) return;
    P.push({ x: x0, y: y0, vx: vx, vy: vy, size: size, life: life, max: life, color: color, kind: kind });
    state.total++;
    state.lastColor = color;
  }

  function spawn(e) {
    if (!gate()) return;
    var x = e.clientX, y = e.clientY;
    var dx = lastX === null ? 0 : x - lastX;
    var dy = lastY === null ? 0 : y - lastY;
    var speed = Math.min(28, Math.hypot(dx, dy));
    lastX = x; lastY = y;
    var hot = !!(e.target && e.target.closest && e.target.closest(hotSel));
    var n = Math.min(4, 1 + Math.floor(speed / 9)) + (hot ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283;
      var sp = .16 + Math.random() * (.72 + speed * .035);
      var r = Math.random();
      var color = r < .68 ? WARM[(Math.random() * WARM.length) | 0] : (r < .86 ? HOT[(Math.random() * HOT.length) | 0] : COOL[(Math.random() * COOL.length) | 0]);
      add(x + (Math.random() - .5) * 10, y + (Math.random() - .5) * 10,
          -dx * .045 + Math.cos(a) * sp, -dy * .045 + Math.sin(a) * sp - .28,
          .85 + Math.random() * 2.2, 430 + Math.random() * 560, color,
          Math.random() < .36 ? 'spark' : 'ember');
    }
    wake();
  }

  function burst(e) {
    if (!gate()) return;
    for (var i = 0; i < 17; i++) {
      var a = Math.random() * 6.283, sp = .9 + Math.random() * 3.4;
      var color = i % 4 === 0 ? COOL[(Math.random() * COOL.length) | 0] : (i % 3 === 0 ? HOT[(Math.random() * HOT.length) | 0] : WARM[(Math.random() * WARM.length) | 0]);
      add(e.clientX, e.clientY, Math.cos(a) * sp, Math.sin(a) * sp - 1.15,
          1.1 + Math.random() * 2.4, 520 + Math.random() * 620, color, 'spark');
    }
    wake();
  }

  function tick() {
    raf = 0;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i];
      p.life -= 16.7;
      if (p.life <= 0) { P.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy;
      p.vx *= .977; p.vy = p.vy * .986 + .034;
      var k = p.life / p.max;
      var a = Math.min(.96, k * 1.35);
      var radius = Math.max(.35, p.size * (.45 + .55 * k));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 4.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, 6.2832); ctx.fill();
      if (p.kind === 'spark') {
        ctx.globalAlpha = a * .62;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(.6, p.size * .58);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 2.8, p.y - p.vy * 2.8); ctx.stroke();
      }
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    state.count = P.length;
    if (P.length) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, W, H);
  }

  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  w.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    spawn(e);
  }, { passive: true });
  w.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') return;
    burst(e);
  }, { passive: true });
  w.addEventListener('pointerleave', function () { lastX = null; lastY = null; }, { passive: true });
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { P.length = 0; state.count = 0; }
  });
})();
