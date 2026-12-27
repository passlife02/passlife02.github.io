/* PRTS operator-link polish for the existing lab.js preloader.
   The gate logic (progress, Enter/Space/click, focus, audio gesture) stays in lab.js;
   this layer only maps its progress to the Tanya character reveal and pointer parallax. */
(function () {
  'use strict';
  var pre = document.getElementById('preload');
  if (!pre) return;
  var lastPct = -1;
  var px = 0, py = 0, tx = 0, ty = 0, moving = false;

  function state() {
    try { return window.__lab ? window.__lab.state : null; } catch (e) { return null; }
  }

  function paint() {
    var s = state();
    if (!s) { requestAnimationFrame(paint); return; }
    if (s.entered) {
      pre.style.setProperty('--pre-cut', '0%');
      return;
    }
    var p = Math.max(0, Math.min(100, Number(s.progress) || 0));
    var pct = Math.round(p);
    if (pct !== lastPct) {
      lastPct = pct;
      pre.style.setProperty('--pre-cut', (100 - p).toFixed(1) + '%');
      pre.dataset.phase = p < 30 ? 'linking' : p < 68 ? 'syncing' : p < 100 ? 'arming' : 'ready';
    }
    requestAnimationFrame(paint);
  }

  function ease() {
    px += (tx - px) * 0.16;
    py += (ty - py) * 0.16;
    pre.style.setProperty('--pre-px', px.toFixed(3));
    pre.style.setProperty('--pre-py', py.toFixed(3));
    if (Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002) requestAnimationFrame(ease);
    else moving = false;
  }

  addEventListener('pointermove', function (e) {
    var s = state();
    if (s && s.entered) return;
    if (pre.hidden || pre.classList.contains('is-leaving')) return;
    tx = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
    ty = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
    if (!moving) { moving = true; requestAnimationFrame(ease); }
  }, { passive: true });

  // Paint immediately and also after lab.js has switched to the ready state.
  requestAnimationFrame(paint);
})();
