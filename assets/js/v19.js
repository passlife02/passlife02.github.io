/* PASSLIFE // 02 — v19 interactivity layer
   Keeps the cold-boot terminal visible while the full-screen Tanya stage rises underneath,
   then adds pointer light, a soft cursor aura and subtle physical tilt to the work cards. */
(function () {
  'use strict';
  var d = document, w = window, b = d.body;
  var reduce = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = !!(w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce);
  var boot = d.getElementById('boot15');

  /* 01 / one continuous transition: terminal blasts through toward the Tanya stage. */
  function watchBoot() {
    if (!boot) return;
    function check() {
      if (boot.dataset.phase === 'loader' && !boot.classList.contains('v19-bootout')) {
        boot.classList.add('v19-bootout');
        setTimeout(function () { boot.classList.add('v19-bootbye'); }, 660);
      }
    }
    if ('MutationObserver' in w) new MutationObserver(check).observe(boot, { attributes: true, attributeFilter: ['data-phase'] });
    check();
  }

  /* 02 / hero light follows the pointer in addition to the existing art/ring parallax. */
  function reactHero() {
    if (reduce || !b.classList.contains('v19') || b.classList.contains('v22')) return;
    var hero = d.querySelector('.v13-hero');
    if (!hero) return;
    if (!hero.querySelector('.v19-glow')) {
      var glow = d.createElement('i');
      glow.className = 'v19-glow';
      glow.setAttribute('aria-hidden', 'true');
      hero.appendChild(glow);
    }
    var tx = 0, ty = 0, raf = 0;
    function paint() {
      raf = 0;
      hero.style.setProperty('--px', tx.toFixed(0) + 'px');
      hero.style.setProperty('--py', ty.toFixed(0) + 'px');
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      var r = hero.getBoundingClientRect();
      tx = r.width * .72; ty = r.height * .36;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
  }

  /* 03 / work cards lean toward the pointer; CSS uses the --rx / --ry values. */
  function workTilt() {
    if (reduce || !b.classList.contains('v19') || b.classList.contains('v22')) return;
    var grid = d.getElementById('workGrid');
    if (!grid) return;
    grid.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.work-card');
      if (!c || grid.classList.contains('is-filtering')) return;
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / Math.max(1, r.width) - .5;
      var y = (e.clientY - r.top) / Math.max(1, r.height) - .5;
      c.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      c.style.setProperty('--rx', (y * -5).toFixed(2) + 'deg');
    }, { passive: true });
    grid.addEventListener('pointerleave', function () {
      Array.prototype.forEach.call(grid.querySelectorAll('.work-card'), function (c) {
        c.style.removeProperty('--rx'); c.style.removeProperty('--ry');
      });
    });
  }

  /* 04 / soft screen-blend cursor aura, gold on normal surfaces and cyan over links/cards. */
  function cursorAura() {
    if (!fine || !b.classList.contains('v19') || b.classList.contains('v20')) return;
    var cur = d.createElement('div');
    cur.className = 'v19-cursor';
    cur.setAttribute('aria-hidden', 'true');
    b.appendChild(cur);
    var tx = w.innerWidth / 2, ty = w.innerHeight / 2, cx = tx, cy = ty, shown = false, down = false;
    var sel = 'a,button,.work-card,.orbit-card,.vcap-tab,.chan,.af-btn,.wf-btn,.copy-btn';
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; cur.classList.add('is-on'); }
      var t = e.target;
      cur.classList.toggle('is-hot', !!(t && t.closest && t.closest(sel)));
    }, { passive: true });
    d.addEventListener('pointerdown', function () { down = true; cur.classList.add('is-down'); }, { passive: true });
    d.addEventListener('pointerup', function () { down = false; cur.classList.remove('is-down'); }, { passive: true });
    d.addEventListener('mouseout', function (e) { if (!e.relatedTarget) { shown = false; cur.classList.remove('is-on'); } });
    function tick() {
      cx += (tx - cx) * .19; cy += (ty - cy) * .19;
      if (Math.abs(tx - cx) < .05) cx = tx;
      if (Math.abs(ty - cy) < .05) cy = ty;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      var drift = 1 + Math.min(1, Math.hypot(tx - cx, ty - cy) / 80) * .22;
      if (!down) cur.style.scale = drift.toFixed(3);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    w.__v19Cursor = cur;
  }

  watchBoot();
  reactHero();
  workTilt();
  cursorAura();

  w.__v19 = {
    cursor: fine,
    bootTransition: !!(boot && boot.classList.contains('v19-bootout')),
    heroGlow: !!d.querySelector('.v19-glow'),
    get heroLight() {
      var h = d.querySelector('.v13-hero');
      return h ? { x: h.style.getPropertyValue('--px'), y: h.style.getPropertyValue('--py') } : null;
    }
  };
})();
