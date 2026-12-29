/* PASSLIFE // 02 — v10 LAB / FIELD INDEX
   No frameworks. Canvas for the calibration gate, hero field and project atlas. */
(function () {
  'use strict';
  var DATA = window.SITE_DATA || {};
  var makeArt = window.makeArt || function () { return ''; };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WORKS = (DATA.works || []).map(function (w, i) { return Object.assign({}, w, { _kind: 'featured', _i: i }); });
  var ARCHIVE = (DATA.archive || []).map(function (a, i) { return Object.assign({}, a, { _kind: 'archive', _i: i, title: a.name || a.title, brief: a.line || '' }); });
  var ALL = WORKS.concat(ARCHIVE);
  var byId = {}; ALL.forEach(function (w) { byId[w.id] = w; });
  var toastTimer = 0;
  function toast(msg) { var el = $('#toast'); if (!el) return; el.textContent = msg; el.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200); }

  /* ══════════════ 1. CALIBRATION GATE (canvas, click to enter) ══════════════ */
  var enterGame = { ready: false, entered: false, started: 0, progress: 0, raf: 0, t: 0, done: false };
  var preCanvas = $('#preCanvas'), preCtx = preCanvas && preCanvas.getContext('2d');
  var preW = 0, preH = 0, preDpr = 1;
  function sizeCanvas(c, ctx) {
    var r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.6);
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    c.width = Math.round(w * d); c.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    return { w: w, h: h, d: d };
  }
  function resizePre(live) { if (!preCanvas) return; var s = sizeCanvas(preCanvas, preCtx); preW = s.w; preH = s.h; preDpr = s.d; }
  var preTicksBuilt = false;
  function buildTicks() { var box = $('#preTicks'); if (!box || preTicksBuilt) return; preTicksBuilt = true; var s = ''; for (var i = 0; i < 32; i++) s += '<i></i>'; box.innerHTML = s; }
  function drawPre(t) {
    if (!preCtx || !preW) return;
    var w = preW, h = preH, ctx = preCtx;
    ctx.clearRect(0, 0, w, h);
    var g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#070b12'); g.addColorStop(.5, '#08101c'); g.addColorStop(1, '#100a17'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * .5, h * .44, 0, w * .5, h * .44, Math.max(w, h) * .58); rg.addColorStop(0, 'rgba(35,76,160,.28)'); rg.addColorStop(.55, 'rgba(8,20,35,.1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
    // perspective dot field
    var cols = Math.max(26, Math.round(w / 40)), rows = 22;
    for (var r = 0; r < rows; r++) {
      var dep = r / (rows - 1), yy = h * .54 + (r - rows * .42) * (h * .0195) * (1 + r * .085);
      for (var c = 0; c < cols; c++) {
        var x = (c / (cols - 1)) * w, wave = Math.sin(c * .27 + t * .85 + r * .34) * (6 + 22 * dep) + Math.cos(r * .42 - t * .55) * 8;
        var y = yy + wave; var col = .5 + .5 * Math.sin(c * .11 + r * .23 + t * .25);
        var cr = Math.round(60 + 110 * col), cg = Math.round(190 + 55 * col), cb = Math.round(225 + 25 * col);
        ctx.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + (0.16 + 0.54 * dep * (0.55 + .45 * Math.sin(c * .2 + r * .35 + t))) + ')';
        var sz = 1 + 1.5 * dep; ctx.fillRect(x, y, sz, sz);
      }
    }
    // large calibration rings behind wordmark
    var cx = w * .5, cy = h * .44, R = Math.min(w, h) * .3;
    ctx.save(); ctx.translate(cx, cy); ctx.lineWidth = 1;
    for (var k = 0; k < 3; k++) {
      var rr = R * (1 + k * .22) + Math.sin(t * .8 + k) * 3;
      ctx.strokeStyle = k === 1 ? 'rgba(217,255,63,.25)' : 'rgba(73,230,255,.22)';
      ctx.setLineDash(k === 1 ? [2, 9] : [48, 20, 8, 20]); ctx.lineDashOffset = (k % 2 ? -1 : 1) * t * (12 + k * 8);
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (var a = 0; a < 6; a++) {
      var ang = t * .18 + a * Math.PI / 3; var x1 = Math.cos(ang) * R * .98, y1 = Math.sin(ang) * R * .98;
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 * 1.2, y1 * 1.2); ctx.stroke();
    }
    ctx.restore();
    // sweeping scan line
    var sy = ((t * 36) % (h + 160)) - 80; var lg = ctx.createLinearGradient(0, sy - 20, 0, sy + 20); lg.addColorStop(0, 'rgba(73,230,255,0)'); lg.addColorStop(.5, 'rgba(73,230,255,.08)'); lg.addColorStop(1, 'rgba(73,230,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, sy - 20, w, 40);
    // floating sparks
    for (var s = 0; s < 16; s++) { var sx = (s * 137.5 + t * (8 + s % 4) * .6) % w, sp = (s * 83.1 + t * (9 + s % 5)) % (h + 30) - 15; ctx.fillStyle = s % 3 === 0 ? 'rgba(255,75,134,.45)' : (s % 3 === 1 ? 'rgba(217,255,63,.45)' : 'rgba(73,230,255,.5)'); ctx.fillRect(sx, h - sp, s % 4 === 0 ? 2 : 1, s % 4 === 0 ? 2 : 1); }
  }
  function renderPreProgress() {
    var pct = Math.min(100, Math.floor(enterGame.progress));
    var bar = $('#preBar'), num = $('#prePct'), log = $('#preLog');
    if (bar) bar.style.width = pct + '%'; if (num) num.textContent = String(pct).padStart(2, '0');
    var ticks = $$('#preTicks i'); var on = Math.round(pct / 100 * ticks.length);
    ticks.forEach(function (el, i) { el.className = i < on ? (i < ticks.length * .8 ? 'on' : 'hot') : ''; });
    if (log && !enterGame.ready) {
      var msg = pct < 24 ? 'PRTS // 正在建立神经链路' : pct < 52 ? '正在读取 ' + ALL.length + ' 个开源坐标' : pct < 80 ? '校验魔力回路 — TYPE 95' : '神经同调完成 — 等待唤醒';
      if (log.textContent !== msg) log.textContent = msg;
    }
  }
  function preLoop(now) {
    if (enterGame.entered) return;
    enterGame.t = (now || performance.now()) / 1000;
    if (preCanvas && preCanvas.clientWidth > 8) drawPre(enterGame.t);
    var elapsed = performance.now() - enterGame.started;
    var timeP = Math.min(1, elapsed / (reduce ? 350 : 2500));
    var target = Math.min(1, 0.14 + timeP * 0.72 + (enterGame.assetsReady ? timeP * 0.15 : 0));
    if (enterGame.assetsReady && timeP >= 1) target = 1;
    enterGame.progress += (target * 100 - enterGame.progress) * 0.14;
    // v14: the visual gate is drawn by v14.js; finish the hidden legacy store on time
    // even when requestAnimationFrame is throttled (background tab / headless capture).
    if (target === 1) enterGame.progress = 100;
    renderPreProgress();
    if (target === 1 && enterGame.progress >= 100 && !enterGame.ready) becomeReady();
    if (enterGame.entered || enterGame.done) return;
    enterGame.raf = requestAnimationFrame(preLoop);
  }
  function becomeReady() {
    enterGame.ready = true; enterGame.done = true;
    var pre = $('#preload'); if (pre) pre.setAttribute('data-state', 'ready');
    var state = $('#preState'); if (state) state.innerHTML = '<i></i> READY';
    var btn = $('#preEnter'); if (btn) { btn.disabled = false; try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }
    var hint = $('#preHint'); if (hint) hint.textContent = '一切就绪 — 点击按钮或按 Enter 进入';
    var log = $('#preLog'); if (log) log.textContent = 'LINK ESTABLISHED // 等待点击进入终端';
    cancelAnimationFrame(enterGame.raf);
  }
  function setupPreload() {
    if (!preCanvas) return;
    resizePre(); buildTicks(); enterGame.started = performance.now();
    window.addEventListener('resize', function () { if (!enterGame.entered) resizePre(); });
    var assetsReady = false;
    var img = new Image(); img.onload = img.onerror = function () { assetsReady = true; enterGame.assetsReady = true; }; img.src = 'assets/img/wechat-qr.png';
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.race([Promise.all([fonts, new Promise(function (res) { setTimeout(res, 1200); })]), new Promise(function (res) { setTimeout(res, 2800); })]).then(function () { enterGame.assetsReady = true; });
    if (reduce) { enterGame.assetsReady = true; }
    enterGame.raf = requestAnimationFrame(preLoop);
    // wait a beat for fonts and first paint before allowing the ready state
    enterGame.started = performance.now();
    var enter = $('#preEnter'); if (enter) enter.addEventListener('click', enterSite);
    document.addEventListener('keydown', function (e) {
      if (!enterGame.entered && enterGame.ready && (e.key === 'Enter' || e.key === ' ') && document.activeElement !== enter) { e.preventDefault(); enterSite(); }
    });
  }
  function skipPreload() {
    enterGame.entered = true; enterGame.ready = true; enterGame.done = true;
    var pre = $('#preload'); if (pre) { pre.classList.add('is-leaving'); pre.hidden = true; pre.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('is-loading'); document.body.classList.add('entered');
    var page = $('#page'); if (page) page.inert = false;
    initPage();
  }
  function enterSite() {
    if (enterGame.entered) return; if (!enterGame.ready) return;
    enterGame.entered = true; enterGame.done = true;
    var pre = $('#preload'); if (pre) pre.classList.add('is-leaving');
    document.body.classList.remove('is-loading'); document.body.classList.add('entered');
    var page = $('#page'); if (page) page.inert = false;
    initPage();
    try { startMusic(true); } catch (e) {}
    setTimeout(function () { if (pre) { pre.hidden = true; pre.setAttribute('aria-hidden', 'true'); } }, 640);
  }

  /* ══════════════ 2. BACKGROUND MUSIC ══════════════ */
  var bgm = $('#bgm'), soundBtn = $('#soundBtn'), soundTxt = $('#soundTxt'), wantMusic = true;
  function syncSound() {
    if (!soundBtn || !bgm) return; var on = !bgm.paused && !bgm.ended;
    soundBtn.classList.toggle('is-on', on); soundBtn.setAttribute('aria-pressed', String(on));
    if (soundTxt) soundTxt.textContent = on ? '配乐 开' : '配乐 关';
  }
  function startMusic(fromEnter) {
    if (!bgm) return; bgm.volume = 0.33;
    if (!wantMusic) return;
    var p = bgm.play(); if (p && p.then) p.then(syncSound).catch(function () { syncSound(); if (fromEnter) wantMusic = true; });
  }
  function setupMusic() {
    if (!bgm) return;
    bgm.addEventListener('playing', syncSound); bgm.addEventListener('pause', syncSound);
    if (soundBtn) soundBtn.addEventListener('click', function () {
      if (bgm.paused) { wantMusic = true; startMusic(false); } else { wantMusic = false; bgm.pause(); }
    });
    try { if (localStorage.getItem('passlife02:music') === 'off') wantMusic = false; } catch (e) {}
    bgm.addEventListener('playing', function () { try { localStorage.setItem('passlife02:music', 'on'); } catch (e) {} });
    bgm.addEventListener('pause', function () { try { localStorage.setItem('passlife02:music', 'off'); } catch (e) {} });
    syncSound();
  }

  /* ══════════════ 3. HERO FIELD / ORBIT ══════════════ */
  var heroCanvas = $('#heroCanvas'), heroCtx = heroCanvas && heroCanvas.getContext('2d'), heroW = 0, heroH = 0, heroVisible = true, heroDpr = 1;
  function resizeHero() { if (!heroCanvas) return; var r = heroCanvas.getBoundingClientRect(); heroDpr = Math.min(window.devicePixelRatio || 1, 1.5); heroW = Math.max(1, Math.round(r.width)); heroH = Math.max(1, Math.round(r.height)); heroCanvas.width = Math.round(heroW * heroDpr); heroCanvas.height = Math.round(heroH * heroDpr); heroCtx.setTransform(heroDpr, 0, 0, heroDpr, 0, 0); }
  var sparks = []; for (var si = 0; si < 46; si++) sparks.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, ph: Math.random() * 6.28, sp: .1 + Math.random() * .25 });
  var hTime = 0;
  function drawHero(now) {
    if (!heroCtx || !heroW) return;
    var ctx = heroCtx, w = heroW, h = heroH, t = (now || 0) / 1000;
    ctx.clearRect(0, 0, w, h);
    // soft aurora ribbons
    for (var k = 0; k < 3; k++) {
      ctx.beginPath(); var grad = ctx.createLinearGradient(0, 0, w, h);
      if (k === 0) { grad.addColorStop(0, 'rgba(73,230,255,.0)'); grad.addColorStop(.45, 'rgba(73,230,255,.16)'); grad.addColorStop(1, 'rgba(32,69,255,0)'); }
      if (k === 1) { grad.addColorStop(0, 'rgba(217,255,63,0)'); grad.addColorStop(.5, 'rgba(217,255,63,.1)'); grad.addColorStop(1, 'rgba(255,122,67,0)'); }
      if (k === 2) { grad.addColorStop(0, 'rgba(255,75,134,0)'); grad.addColorStop(.55, 'rgba(255,75,134,.1)'); grad.addColorStop(1, 'rgba(73,230,255,0)'); }
      ctx.strokeStyle = grad; ctx.lineWidth = k === 0 ? 1.4 : 1; ctx.beginPath();
      for (var x = -20; x <= w + 20; x += 22) {
        var y = h * (.2 + k * .22) + Math.sin(x * .0034 + t * (.2 + k * .07) + k * 2) * (46 + k * 12) + Math.sin(x * .0019 - t * .16 + k) * 50;
        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // drifting particles + connection lines near orbit
    var ox = w > 900 ? w * .76 : w * .5, oy = w > 900 ? h * .47 : h * .68;
    for (var i = 0; i < sparks.length; i++) {
      var s = sparks[i]; var sx = (s.x * w + Math.sin(t * s.sp + s.ph) * 28 + t * 4 * s.z) % w; if (sx < 0) sx += w;
      var sy = (s.y * h + Math.cos(t * s.sp * .8 + s.ph) * 20 - t * 3 * s.z) % h; if (sy < 0) sy += h;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(255,75,134,.65)' : i % 3 === 0 ? 'rgba(217,255,63,.6)' : 'rgba(73,230,255,.55)';
      var ss = .7 + s.z * 1.7; ctx.beginPath(); ctx.arc(sx, sy, ss, 0, 6.3); ctx.fill();
      if (i % 6 === 0) { var dx = sx - ox, dy = sy - oy; if (dx * dx + dy * dy < 320 * 320) { ctx.strokeStyle = 'rgba(73,230,255,.06)'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ox, oy); ctx.stroke(); } }
    }
    // concentric orbit echoes behind the card ring
    ctx.save(); ctx.translate(ox, oy); ctx.strokeStyle = 'rgba(73,230,255,.13)'; ctx.lineWidth = 1; ctx.setLineDash([3, 8]); ctx.lineDashOffset = t * 8; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(217,255,63,.1)'; ctx.beginPath(); ctx.arc(0, 0, 330, t * .15, t * .15 + 1.3); ctx.stroke(); ctx.restore();
    // film grain sweep
    var sy2 = ((t * 22) % (h + 120)) - 60; var lg = ctx.createLinearGradient(0, sy2 - 24, 0, sy2 + 24); lg.addColorStop(0, 'rgba(73,230,255,0)'); lg.addColorStop(.5, 'rgba(73,230,255,.035)'); lg.addColorStop(1, 'rgba(73,230,255,0)'); ctx.fillStyle = lg; ctx.fillRect(0, sy2 - 24, w, 48);
  }
  function heroLoop(now) { if (heroVisible && document.body.classList.contains('entered') && !reduce) drawHero(now); requestAnimationFrame(heroLoop); }
  function initHero() {
    if (!$('#heroStats')) return;
    $('#heroStats').innerHTML = (DATA.stats || []).map(function (s) { return '<div class="hstat"><b>' + esc(s.value) + '</b><span>' + esc(s.cn) + ' — ' + esc(s.label) + '</span></div>'; }).join('');
    // orbit cards
    var ring = $('#orbitRing'); if (!ring) return;
    ring.innerHTML = WORKS.map(function (w, i) { return '<button class="orbit-card" type="button" data-i="' + i + '" style="--i:' + i + '" aria-label="打开 ' + esc(w.title) + ' 的作品档案"><span class="oc-inner"><span class="oc-art">' + makeArt(w.art) + '</span><span class="oc-meta"><span class="oc-no">' + esc(w.no) + ' — ' + esc(w.category) + '</span><span class="oc-title">' + esc(w.title) + '</span><span class="oc-cn">' + esc(w.cn) + '</span></span></span></button>'; }).join('');
    var cards = $$('.orbit-card', ring), stage = $('#heroOrbit');
    var rot = 0, vel = .075, hovering = false, dragging = false, startX = 0, startRot = 0, lastX = 0, moved = 0, front = -1, raf = 0, ticks = 0, skips = 0, lastTickAt = performance.now();
    var step = 360 / Math.max(1, WORKS.length);
    function setRot(v) { rot = v; ring.style.setProperty('--orbit-rot', rot.toFixed(2) + 'deg'); var f = ((Math.round(-rot / step) % cards.length) + cards.length) % cards.length; if (f !== front) { front = f; var w = WORKS[f]; $('#orbitNo').textContent = String(f + 1).padStart(2, '0'); $('#orbitName').textContent = w.title; cards.forEach(function (c, i) { c.classList.toggle('is-front', i === f); c.setAttribute('aria-current', i === f ? 'true' : 'false'); }); } }
    setRot(0);
    function tick() { ticks++; lastTickAt = performance.now(); var box = stage.getBoundingClientRect(), inView = box.bottom > 0 && box.top < innerHeight; if (!reduce && !hovering && !dragging && inView && document.body.classList.contains('entered')) setRot(rot + vel); else skips++; raf = requestAnimationFrame(tick); }
    raf = requestAnimationFrame(tick);
    // rAF can pause after navigation / headless focus changes; keep the console alive with a quiet fallback beat.
    setInterval(function () { if (performance.now() - lastTickAt < 280) return; var box = stage.getBoundingClientRect(), inView = box.bottom > 0 && box.top < innerHeight; if (!reduce && !hovering && !dragging && inView && document.body.classList.contains('entered')) setRot(rot + vel); }, 100);
    stage.addEventListener('pointerenter', function () { hovering = true; });
    stage.addEventListener('pointerleave', function () { hovering = false; });
    stage.addEventListener('pointerdown', function (e) { if (e.button !== undefined && e.button !== 0) return; dragging = true; startX = lastX = e.clientX; startRot = rot; moved = 0; stage.classList.add('is-dragging'); if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} } });
    stage.addEventListener('pointermove', function (e) { if (!dragging) return; var dx = e.clientX - startX; lastX = e.clientX; moved = Math.max(moved, Math.abs(dx)); setRot(startRot + dx * .34); });
    function endDrag() { if (!dragging) return; dragging = false; stage.classList.remove('is-dragging'); var v = (lastX - startX) * .03; vel = Math.max(-.8, Math.min(.8, v || .075)); if (Math.abs(vel) < .02) vel = .075; startX = 0; setTimeout(function () { moved = 0; }, 30); }
    stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
    cards.forEach(function (c) { c.addEventListener('click', function (e) { if (moved > 8) { e.preventDefault(); e.stopPropagation(); return; } openFolio(WORKS[Number(c.dataset.i)].id); }); });
    stage.addEventListener('keydown', function (e) { if (document.activeElement && document.activeElement.classList.contains('orbit-card')) return; if (e.key === 'ArrowLeft') { e.preventDefault(); setRot(rot - step * (reduce ? 1 : 1)); } else if (e.key === 'ArrowRight') { e.preventDefault(); setRot(rot + step); } });
    var open = $('#orbitOpen'); if (open) open.addEventListener('click', function () { openFolio(WORKS[front < 0 ? 0 : front].id); });
    var latest = $('#openLatest'); if (latest) latest.addEventListener('click', function () { openFolio(WORKS[0].id); });
    // hero canvas
    if (heroCanvas) { resizeHero(); window.addEventListener('resize', function () { resizeHero(); }); if ('IntersectionObserver' in window) { new IntersectionObserver(function (es) { es.forEach(function (en) { heroVisible = en.isIntersecting; }); }, { threshold: .02 }).observe($('#home')); } if (reduce) drawHero(1); else requestAnimationFrame(heroLoop); }
    window.__hero = { getRot: function () { return rot; }, setRot: setRot, getFront: function () { return front; }, cards: cards.length, get hovering() { return hovering; }, get dragging() { return dragging; }, get ticks() { return ticks; }, get skips() { return skips; } };
  }

  /* ══════════════ 4. WORK GALLERY + DOSSIERS ══════════════ */
  var WORK_CATS = [
    { id: 'all', label: '全部', ids: WORKS.map(function (w) { return w.id; }) },
    { id: 'tool', label: '工具', ids: ['automoth'] },
    { id: 'visual', label: '视觉', ids: ['holomend', 'adv-studio'] },
    { id: 'product', label: '产品', ids: ['ad-delivery-admin', 'kotoba'] },
    { id: 'systems', label: '系统', ids: ['smart-site-plc-gateway'] },
    { id: 'play', label: '游戏', ids: ['ares-virus-arena'] }
  ];
  var currentFilter = 'all';
  function initWork() {
    var grid = $('#workGrid'), bar = $('#workFilter'); if (!grid || !bar) return;
    grid.innerHTML = WORKS.map(function (w) {
      var tags = (w.stack || []).slice(0, 4).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      return '<button class="work-card" type="button" data-id="' + esc(w.id) + '" data-size="' + esc(w.size || 'sm') + '" data-tone="' + esc(w.tone || '') + '" data-cat="' + WORK_CATS.filter(function (c) { return c.ids.indexOf(w.id) >= 0 && c.id !== 'all'; }).map(function (c) { return c.id; }).join(' ') + '" aria-label="打开 ' + esc(w.title) + ' 作品档案"><span class="work-art">' + makeArt(w.art) + '<span class="work-no">' + esc(w.no) + '</span></span><span class="work-body"><span class="work-cat"><span>' + esc(w.category) + '</span><em>' + esc(w.lang) + '</em></span><span class="work-name">' + esc(w.title) + '</span><span class="work-cn">' + esc(w.cn) + ' <span>— ' + esc(w.tagline) + '</span></span><span class="work-tags">' + tags + '</span><span class="work-go"><span>' + (w.live ? '在线体验 · 查看档案' : '查看项目档案') + '</span><b>↗</b></span></span></button>';
    }).join('');
    bar.innerHTML = WORK_CATS.map(function (c) { return '<button class="wf-btn' + (c.id === 'all' ? ' is-active' : '') + '" type="button" data-filter="' + c.id + '">' + c.label + '<small>' + String(c.ids.length).padStart(2, '0') + '</small></button>'; }).join('');
    bar.addEventListener('click', function (e) { var b = e.target.closest('.wf-btn'); if (!b) return; applyWorkFilter(b.dataset.filter); });
    grid.addEventListener('click', function (e) { var c = e.target.closest('.work-card'); if (c) openFolio(c.dataset.id); });
    $$('.work-card', grid).forEach(function (c) { c.id = 'work-' + c.dataset.id; });
  }
  function applyWorkFilter(id) {
    currentFilter = id || 'all'; var cat = WORK_CATS.filter(function (c) { return c.id === currentFilter; })[0] || WORK_CATS[0];
    $$('#workFilter .wf-btn').forEach(function (b) { b.classList.toggle('is-active', b.dataset.filter === cat.id); });
    var shown = 0; $$('#workGrid .work-card').forEach(function (c) { var on = cat.ids.indexOf(c.dataset.id) >= 0; c.hidden = !on; if (on) shown++; });
    var count = $('#workCount'); if (count) count.textContent = '显示 ' + String(shown).padStart(2, '0') + ' / ' + String(WORKS.length).padStart(2, '0');
  }
  function initArchive() {
    var box = $('#archiveList'); if (!box) return;
    box.innerHTML = ARCHIVE.map(function (a) { return '<a class="arc-item" href="' + esc(a.repo) + '" target="_blank" rel="noopener" data-lang="' + esc(a.lang) + '"><span class="arc-no">' + esc(a.no) + '</span><span class="arc-main"><span class="arc-name">' + esc(a.name) + '<span>' + esc(a.cn) + '</span></span><span class="arc-line">' + esc(a.line) + '</span></span><span class="arc-lang">' + esc(a.lang) + '</span></a>'; }).join('');
  }
  function openFolio(id) {
    var w = byId[id]; var d = $('#folio'); if (!w || !d) return;
    $('#folioArt').innerHTML = makeArt(w.art || 'archive');
    $('#folioKicker').textContent = w.no + ' — ' + (w.category || (w._kind === 'archive' ? (w.lang + ' / OPEN SOURCE') : 'PROJECT'));
    $('#folioTitle').textContent = w.title || w.name;
    $('#folioCn').textContent = w.cn || '';
    $('#folioBrief').textContent = w.brief || w.tagline || w.line || '';
    var notes = (w.bullets || []).map(function (b) { return '<p>' + esc(b) + '</p>'; }).join('');
    $('#folioNotes').innerHTML = notes; $('#folioNotes').style.display = notes ? '' : 'none';
    var tags = (w.stack || (w._kind === 'archive' ? [w.lang, 'Open Source'] : [])).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    $('#folioTags').innerHTML = tags;
    var act = '';
    if (w.live) act += '<a class="pill-btn is-lime" href="' + esc(w.live) + '" target="_blank" rel="noopener">在线体验 <b>↗</b></a>';
    act += '<a class="pill-btn is-ghost" href="' + esc(w.repo) + '" target="_blank" rel="noopener">查看源码 <b>↗</b></a>';
    $('#folioActions').innerHTML = act;
    $('#folioFoot').textContent = '内容来自公开仓库与本地快照 · 2026.12.26 · 用浏览器直接打开，无需登录';
    if (d.open) d.close();
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    d.scrollTop = 0;
    var copy = $('.folio-copy', d); if (copy) copy.scrollTop = 0;
    d.dataset.id = id;
  }
  function closeOnBackdrop(d) { if (!d) return; d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); }
  function initDialogs() {
    var folio = $('#folio'), qr = $('#qrDialog');
    closeOnBackdrop(folio); closeOnBackdrop(qr);
    var fc = $('#folioClose'); if (fc) fc.addEventListener('click', function () { folio.close(); });
    var qc = $('#qrClose'); if (qc) qc.addEventListener('click', function () { qr.close(); });
  }
  function openQr(kind) {
    var d = $('#qrDialog'); if (!d) return;
    var qq = kind === 'qq';
    var set = function (sel, text) { var el = $(sel); if (el) el.textContent = text; };
    set('#qrCode', qq ? 'QQ' : 'WX'); set('#qrKind', qq ? 'TENCENT QQ' : 'WECHAT');
    set('#qrTitle', qq ? 'QQ 扫码添加' : '微信扫码添加');
    var img = $('#qrImg'); if (img) { img.src = qq ? 'assets/img/qq-qr.png' : 'assets/img/wechat-qr.png'; img.alt = (qq ? 'QQ' : '微信') + '二维码，扫码添加 passlife02'; }
    var id = $('#qrId'); if (id) id.innerHTML = qq ? 'QQ 号 <b>3621375063</b>' : '微信号 <b>YF13282189190</b>';
    set('#qrTip', qq ? '打开 QQ 扫一扫，或保存图片后识别二维码。' : '在微信中扫一扫，或长按识别二维码。');
    if (!d.open) d.showModal();
  }
  function copyVal(text) {
    function fallback() { try { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.focus(); t.select(); var ok = document.execCommand('copy'); document.body.removeChild(t); return ok; } catch (e) { return false; } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('已复制：' + text); }, function () { toast(fallback() ? '已复制：' + text : '复制失败，请手动记下 ' + text); });
    else toast(fallback() ? '已复制：' + text : '复制失败，请手动记下 ' + text);
  }

  /* ══════════════ 5. ATLAS — orbital constellation ══════════════ */
  var atlas = { canvas: null, ctx: null, w: 0, h: 0, dpr: 1, sel: 0, hover: -1, filter: 'all', raf: 0, visible: true, links: [], pos: [], t: 0 };
  var ATLAS_FILTERS = [{ id: 'all', label: '全部 ' + ALL.length }, { id: 'featured', label: '精选 ' + String(WORKS.length).padStart(2, '0') }, { id: 'archive', label: '其他 ' + ARCHIVE.length }];
  function atlasVisible() {
    if (atlas.filter === 'featured') return ALL.map(function (w, i) { return w._kind === 'featured' ? i : -1; }).filter(function (i) { return i >= 0; });
    if (atlas.filter === 'archive') return ALL.map(function (w, i) { return w._kind === 'archive' ? i : -1; }).filter(function (i) { return i >= 0; });
    return ALL.map(function (w, i) { return i; });
  }
  function atlasPanel(i) {
    var w = ALL[i]; if (!w) return;
    atlas.sel = i;
    var no = $('#atlasNo'), kind = $('#atlasKind'), title = $('#atlasTitle2'), cn = $('#atlasCn'), brief = $('#atlasBrief'), tags = $('#atlasTags'), repo = $('#atlasRepo'), pos = $('#atlasPos');
    if (no) no.textContent = w.no; if (kind) kind.textContent = w._kind === 'featured' ? '精选作品' : '开源仓库';
    if (title) title.textContent = w.title; if (cn) cn.textContent = w.cn;
    if (brief) brief.textContent = w.brief || w.tagline || '';
    if (tags) tags.innerHTML = (w.stack || (w._kind === 'archive' ? [w.lang, 'Open Source', 'GitHub'] : [])).slice(0, 4).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    var related = $('#atlasRelated');
    if (related) {
      var counts = {};
      (atlas.links || []).forEach(function (l) { if (l.a === i && l.b !== i) counts[l.b] = (counts[l.b] || 0) + 2; if (l.b === i && l.a !== i) counts[l.a] = (counts[l.a] || 0) + 2; });
      var relIds = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 4);
      related.innerHTML = relIds.map(function (k) { var n = ALL[k]; return '<button class="ap-rel" type="button" data-atlas-rel="' + k + '"><b>' + esc(n.no) + '</b>' + esc(n.title) + '</button>'; }).join('');
    }
    if (repo) { repo.href = w.repo || '#'; repo.style.display = w.repo ? '' : 'none'; }
    if (pos) pos.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(ALL.length).padStart(2, '0');
    var open = $('#atlasOpen'); if (open) open.textContent = w._kind === 'featured' ? '打开档案 ↗' : '在 GitHub 打开 ↗';
    var tag = $('#atlasHover'); if (tag) tag.classList.remove('is-on');
  }
  function atlasResize() {
    var c = atlas.canvas; if (!c) return; var r = c.getBoundingClientRect(); var d = Math.min(window.devicePixelRatio || 1, 2);
    atlas.dpr = d; atlas.w = Math.max(1, Math.round(r.width)); atlas.h = Math.max(1, Math.round(r.height)); c.width = Math.round(atlas.w * d); c.height = Math.round(atlas.h * d); atlas.ctx.setTransform(d, 0, 0, d, 0, 0);
    atlasLayout();
    drawAtlas(reduce ? 0 : performance.now());
  }
  function atlasLayout() {
    var w = atlas.w, h = atlas.h; if (!w) return;
    var cx = w * .5, cy = h * .5, golden = 2.399963;
    atlas.pos = ALL.map(function (_, i) { var r = 0.14 + 0.78 * Math.sqrt(i / Math.max(1, ALL.length - 1)); var a = i * golden - 1.7; return { x: cx + Math.cos(a) * r * w * .41, y: cy + Math.sin(a) * r * h * .39, a: a, r: r }; });
    // connections inside each module + featured ring
    var links = [], seen = {}; (DATA.modules || []).forEach(function (m, mi) { var ids = (m.items || []).filter(function (id) { return byId[id]; }); for (var k = 0; k < ids.length; k++) { var a = ALL.indexOf(byId[ids[k]]); var b = ids[k + 1] ? ALL.indexOf(byId[ids[k + 1]]) : a; if (a !== b) { var key = Math.min(a, b) + '-' + Math.max(a, b); if (!seen[key]) { seen[key] = 1; links.push({ a: a, b: b, m: mi }); } } } });
    for (var i = 0; i < WORKS.length; i++) { var a2 = i, b2 = (i + 1) % WORKS.length; links.push({ a: a2, b: b2, m: 9 }); }
    atlas.links = links;
    updateTag(true);
  }
  function atlasNearest(x, y) {
    var best = -1, bd = 24 * 24, vis = atlasVisible();
    for (var k = 0; k < vis.length; k++) { var i = vis[k], p = atlas.pos[i]; if (!p) continue; var dx = x - p.x, dy = y - p.y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = i; } }
    return best;
  }
  function updateTag(onlySelected) {
    var tag = $('#atlasHover'); if (!tag) return; var i = atlas.hover >= 0 ? atlas.hover : (onlySelected ? atlas.sel : atlas.hover); if (i < 0 || !atlas.pos[i]) { tag.classList.remove('is-on'); return; }
    var p = atlas.pos[i], w = ALL[i]; tag.textContent = w.no + '  ' + w.title; tag.style.left = Math.max(70, Math.min(atlas.w - 70, p.x)) + 'px'; tag.style.top = Math.max(48, p.y) + 'px'; tag.classList.add('is-on');
  }
  function drawAtlas(now) {
    var ctx = atlas.ctx; if (!ctx || !atlas.w) return;
    var w = atlas.w, h = atlas.h, t = (now || 0) / 1000; if (reduce) t = 0;
    ctx.clearRect(0, 0, w, h);
    var bg = ctx.createRadialGradient(w * .45, h * .5, 10, w * .45, h * .5, Math.max(w, h) * .62); bg.addColorStop(0, 'rgba(20,62,108,.38)'); bg.addColorStop(.55, 'rgba(8,20,38,.22)'); bg.addColorStop(1, 'rgba(3,8,16,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // faint elliptical orbits
    ctx.save(); for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(w * .5, h * .5, w * (.2 + k * .09), h * (.17 + k * .078), -.16, 0, 6.3); ctx.strokeStyle = k === 1 ? 'rgba(73,230,255,.15)' : 'rgba(125,170,255,.1)'; ctx.lineWidth = 1; ctx.setLineDash(k === 2 ? [2, 7] : []); ctx.stroke(); } ctx.setLineDash([]); ctx.restore();
    // decorative radial ticks
    ctx.save(); ctx.translate(w * .5, h * .5); for (var a = 0; a < 48; a++) { var ang = a / 48 * 6.283; var len = a % 4 === 0 ? 9 : 4; var rr = Math.min(w, h) * .46; ctx.strokeStyle = 'rgba(120,200,255,.14)'; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); ctx.lineTo(Math.cos(ang) * (rr + len), Math.sin(ang) * (rr + len)); ctx.stroke(); } ctx.restore();
    // background wisps
    ctx.strokeStyle = 'rgba(105,160,255,.07)'; ctx.lineWidth = 1; for (var q = 0; q < 3; q++) { ctx.beginPath(); for (var x = 0; x <= w; x += 16) { var y = h * (.25 + q * .22) + Math.sin(x * .008 + t * .16 + q * 1.6) * (18 + q * 8) + Math.sin(x * .019 - t * .12) * 7; if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
    var vis = atlasVisible(), filtered = atlas.filter !== 'all';
    // links
    for (var li = 0; li < atlas.links.length; li++) {
      var l = atlas.links[li], pa = atlas.pos[l.a], pb = atlas.pos[l.b]; if (!pa || !pb) continue;
      var activeA = vis.indexOf(l.a) >= 0, activeB = vis.indexOf(l.b) >= 0; var linkedSel = (atlas.sel === l.a || atlas.sel === l.b || atlas.hover === l.a || atlas.hover === l.b);
      var alpha = l.m === 9 ? .1 : (linkedSel ? .6 : (activeA && activeB ? .23 : .045)); if (filtered && !(activeA && activeB)) alpha *= .4;
      var col = l.m === 9 ? '73,230,255' : l.m === 0 ? '217,255,63' : l.m === 1 ? '255,125,170' : l.m === 2 ? '73,230,255' : l.m === 3 ? '255,170,80' : '160,140,255';
      var grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y); grad.addColorStop(0, 'rgba(' + col + ',' + alpha + ')'); grad.addColorStop(1, 'rgba(' + col + ',' + (alpha * .35) + ')');
      ctx.strokeStyle = grad; ctx.lineWidth = linkedSel ? 1.6 : 1; ctx.beginPath();
      var mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2, bend = l.m === 9 ? 0 : (l.a % 2 ? 1 : -1) * 26;
      ctx.moveTo(pa.x, pa.y); ctx.quadraticCurveTo(mx + (pa.y - pb.y) * .06, my + (pb.x - pa.x) * .04 + bend, pb.x, pb.y); ctx.stroke();
      if (!reduce && (linkedSel || (li % 3 === 0 && alpha > .15))) { var tt = ((t * .22 + li * .17) % 1); var qx = (1 - tt) * (1 - tt) * pa.x + 2 * (1 - tt) * tt * (mx + (pa.y - pb.y) * .06) + tt * tt * pb.x, qy = (1 - tt) * (1 - tt) * pa.y + 2 * (1 - tt) * tt * (my + (pb.x - pa.x) * .04 + bend) + tt * tt * pb.y; ctx.fillStyle = 'rgba(' + col + ',.85)'; ctx.beginPath(); ctx.arc(qx, qy, 2, 0, 6.3); ctx.fill(); }
    }
    // nodes
    for (var i = 0; i < ALL.length; i++) {
      var p = atlas.pos[i], wd = ALL[i]; if (!p) continue; var on = vis.indexOf(i) >= 0; var hot = i === atlas.sel || i === atlas.hover; var feat = wd._kind === 'featured';
      var baseA = on ? 1 : .12; if (!on) continue;
      var pulse = reduce ? 0 : (Math.sin(t * 1.7 + i * 1.1) * .5 + .5);
      if (feat) {
        var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, hot ? 34 : 24); gr.addColorStop(0, hot ? 'rgba(217,255,63,.32)' : 'rgba(73,230,255,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 34 : 24, 0, 6.3); ctx.fill();
        ctx.strokeStyle = hot ? 'rgba(217,255,63,.9)' : 'rgba(217,255,63,.55)'; ctx.lineWidth = hot ? 1.6 : 1; ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 12 + pulse * 1.6 : 10, 0, 6.3); ctx.stroke();
        ctx.fillStyle = hot ? '#d9ff3f' : '#b8e833'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.PI / 4); ctx.fillRect(-4.2, -4.2, 8.4, 8.4); ctx.restore();
      } else {
        if (hot) { ctx.strokeStyle = 'rgba(73,230,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, 13 + pulse * 2, 0, 6.3); ctx.stroke(); }
        ctx.fillStyle = hot ? '#e6fbff' : '#49e6ff'; ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 5.5 : 3.8, 0, 6.3); ctx.fill();
        ctx.strokeStyle = 'rgba(73,230,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, 7.5, 0, 6.3); ctx.stroke();
      }
      if (hot) { ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, feat ? 21 : 17, t * 1.2, t * 1.2 + 2.4); ctx.stroke(); }
      ctx.font = '500 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = hot ? '#ffffff' : (feat ? 'rgba(217,255,63,.7)' : 'rgba(140,200,230,.55)'); ctx.fillText(String(i + 1).padStart(2, '0'), p.x, p.y + (feat ? 27 : 20));
    }
    // corner sweep dot
    if (!reduce) { var sx = (t * 26) % w; ctx.fillStyle = 'rgba(73,230,255,.35)'; ctx.fillRect(sx, 0, 1, h); }
  }
  function atlasLoop(now) { if (atlas.visible && document.body.classList.contains('entered') && !reduce) drawAtlas(now); if (reduce) drawAtlas(0); atlas.raf = requestAnimationFrame(atlasLoop); }
  function initAtlas() {
    atlas.canvas = $('#atlasCanvas'); if (!atlas.canvas) return; atlas.ctx = atlas.canvas.getContext('2d');
    var fb = $('#atlasFilter'); if (fb) { fb.innerHTML = ATLAS_FILTERS.map(function (f) { return '<button type="button" class="af-btn' + (f.id === 'all' ? ' is-active' : '') + '" data-af="' + f.id + '">' + f.label + '</button>'; }).join(''); fb.addEventListener('click', function (e) { var b = e.target.closest('.af-btn'); if (!b) return; atlas.filter = b.dataset.af; $$('.af-btn', fb).forEach(function (x) { x.classList.toggle('is-active', x === b); }); var v = atlasVisible(); if (v.indexOf(atlas.sel) < 0) atlasPanel(v[0]); if (!reduce) drawAtlas(performance.now()); }); }
    atlasResize(); window.addEventListener('resize', function () { atlasResize(); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { atlasResize(); }).observe(atlas.canvas.parentElement); else window.addEventListener('resize', atlasResize);
    atlasPanel(0); drawAtlas(0);
    atlas.canvas.addEventListener('pointermove', function (e) { var r = atlas.canvas.getBoundingClientRect(); var n = atlasNearest(e.clientX - r.left, e.clientY - r.top); if (n !== atlas.hover) { atlas.hover = n; atlas.canvas.style.cursor = n >= 0 ? 'pointer' : 'crosshair'; updateTag(false); } });
    atlas.canvas.addEventListener('pointerleave', function () { atlas.hover = -1; updateTag(false); });
    atlas.canvas.addEventListener('click', function (e) { var r = atlas.canvas.getBoundingClientRect(); var n = atlasNearest(e.clientX - r.left, e.clientY - r.top); if (n >= 0) atlasPanel(n); });
    atlas.canvas.addEventListener('keydown', function (e) {
      var v = atlasVisible(); if (!v.length) return; var cur = v.indexOf(atlas.sel); if (cur < 0) cur = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); atlasPanel(v[(cur + 1) % v.length]); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); atlasPanel(v[(cur - 1 + v.length) % v.length]); } else if (e.key === 'Enter') { e.preventDefault(); openFolio(ALL[atlas.sel].id); }
    });
    var ap = $('#atlasPrev'), an = $('#atlasNext'), ao = $('#atlasOpen');
    if (ap) ap.addEventListener('click', function () { var v = atlasVisible(); var c = v.indexOf(atlas.sel); atlasPanel(v[(c - 1 + v.length) % v.length]); });
    if (an) an.addEventListener('click', function () { var v = atlasVisible(); var c = v.indexOf(atlas.sel); atlasPanel(v[(c + 1) % v.length]); });
    if (ao) ao.addEventListener('click', function () { openFolio(ALL[atlas.sel].id); });
    var relatedBox = $('#atlasRelated');
    if (relatedBox) relatedBox.addEventListener('click', function (e) { var b = e.target.closest('[data-atlas-rel]'); if (b) atlasPanel(Number(b.dataset.atlasRel)); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (en) { atlas.visible = en.isIntersecting; }); }, { rootMargin: '120px' }).observe(atlas.canvas);
    if (reduce) drawAtlas(0); else requestAnimationFrame(atlasLoop);
  }

  /* ══════════════ 6. CAPABILITIES / CHANNELS / UI ══════════════ */
  function initCap() {
    var box = $('#capBento'); if (!box) return;
    var mods = DATA.modules || []; if (!mods.length) return;
    box.innerHTML = '<div class="vcap-nav" role="tablist" aria-label="能力方向">' + mods.map(function (m, i) {
      return '<button type="button" class="vcap-tab' + (i === 0 ? ' is-active' : '') + '" role="tab" id="vcap-tab-' + i + '" aria-selected="' + (i === 0) + '" data-cap="' + i + '"><span class="vcap-idx">M.0' + (i + 1) + '</span><b>' + esc(m.name) + '</b><small>' + esc(m.en) + '</small><em>' + String(m.count).padStart(2, '0') + '</em></button>';
    }).join('') + '</div><div class="vcap-stage" id="vcapStage" data-tone="0" role="tabpanel" aria-labelledby="vcap-tab-0" aria-live="polite"><div class="vcap-bg" aria-hidden="true"></div><i class="vcap-scan" aria-hidden="true"></i><span class="vcap-big" id="vcapBig" aria-hidden="true">01</span><div class="vcap-top"><span id="vcapCode">CAPABILITY // M.01</span><span>BUILDS <b id="vcapCount">05</b></span></div><div class="vcap-copy"><p class="vcap-kicker" id="vcapKicker"></p><h3 class="vcap-title" id="vcapTitle"></h3><p class="vcap-line" id="vcapLine"></p><div class="vcap-chips" id="vcapChips"></div></div><div class="vcap-foot"><span>SELECT A CLASS // 点击切换方向</span><span id="vcapPos">01 / 05</span></div></div>';
    var stage = $('#vcapStage', box), tabs = $$('.vcap-tab', box), active = 0, timer = 0;
    function select(i, fromUser) {
      active = (i + mods.length) % mods.length; var m = mods[active];
      tabs.forEach(function (t, k) { t.classList.toggle('is-active', k === active); t.setAttribute('aria-selected', String(k === active)); t.tabIndex = k === active ? 0 : -1; });
      stage.dataset.tone = String(active); stage.setAttribute('aria-labelledby', 'vcap-tab-' + active);
      $('#vcapBig').textContent = String(active + 1).padStart(2, '0');
      $('#vcapCode').textContent = 'CAPABILITY // M.0' + (active + 1);
      $('#vcapCount').textContent = String(m.count).padStart(2, '0');
      $('#vcapKicker').textContent = 'CLASS ' + String(active + 1).padStart(2, '0') + ' · ' + m.en;
      $('#vcapTitle').textContent = m.name;
      $('#vcapLine').textContent = m.line;
      $('#vcapChips').innerHTML = (m.items || []).map(function (id, k) { var it = byId[id]; if (!it) return ''; return '<button type="button" class="vcap-chip" data-open="' + esc(id) + '"><span>' + String(k + 1).padStart(2, '0') + '</span>' + esc(it.title || it.name) + '<b>↗</b></button>'; }).join('');
      stage.classList.remove('is-swap'); void stage.offsetWidth; stage.classList.add('is-swap');
      $('#vcapPos').textContent = String(active + 1).padStart(2, '0') + ' / ' + String(mods.length).padStart(2, '0');
      if (fromUser) clearInterval(timer);
    }
    box.addEventListener('click', function (e) {
      var tab = e.target.closest('.vcap-tab'); if (tab) { select(Number(tab.dataset.cap), true); return; }
      var op = e.target.closest('[data-open]'); if (op) openFolio(op.dataset.open);
    });
    box.addEventListener('keydown', function (e) {
      if (!e.target.closest('.vcap-tab')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(active + 1, true); tabs[active].focus(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(active - 1, true); tabs[active].focus(); }
    });
    select(0);
    if (!reduce) timer = setInterval(function () { if (document.body.classList.contains('entered') && !document.hidden) select(active + 1, false); }, 5600);
  }
  /* Channel icons are rendered here (not patched in later) so the real marks
     are present in the first paint, even before any secondary script runs. */
  var CHAN_SVG = {
    wx: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9.3 3.8C4.9 3.8 1.3 6.8 1.3 10.5c0 2.1 1.2 3.9 3.1 5.2l-.8 2.5 2.9-1.5c.9.3 1.8.4 2.8.4.5 0 1 0 1.5-.1-.3-.7-.5-1.4-.5-2.2 0-3.3 3-6 6.8-6 .4 0 .9 0 1.3.1-.8-2.8-3.9-5.1-7.7-5.1Zm-2.7 5.1a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm5.3 0a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm5.4 1.8c-3.2 0-5.8 2.2-5.8 5s2.6 5 5.8 5c.8 0 1.6-.1 2.3-.4l2.2 1.1-.6-1.9c1.2-1 2-2.4 2-4 0-2.7-2.6-4.8-5.9-4.8Zm-1.9 4.1a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm3.8 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/></svg>',
    qq: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2c-3.1 0-5.5 2.5-5.5 6.1v2.4c-1.8 2.1-2.7 4.7-1.6 7.3.4 1 .8 1.8 1.5 2.3.5.4 1.2.2 1.5-.4l.5-1c1.1.4 2.3.6 3.6.6s2.5-.2 3.6-.6l.5 1c.3.6 1 .8 1.5.4.7-.5 1.1-1.3 1.5-2.3 1.1-2.6.2-5.2-1.6-7.3V8.3c0-3.6-2.4-6.1-5.5-6.1Zm-2 8.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm-2 1.2c.9 0 1.7.7 1.7 1.6 0 .9-1.7 2.5-1.7 2.5s-1.7-1.6-1.7-2.5c0-.9.8-1.6 1.7-1.6Z"/></svg>',
    dy: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M16.2 2.8c.4 2.7 2.2 4.4 4.6 4.7v3.1a7.5 7.5 0 0 1-4.5-1.5v6.3c0 3.8-2.8 6.5-6.5 6.5-3.2 0-5.8-2.2-5.8-5.3 0-3.2 2.8-5.5 6.3-5.1v3.2c-1.8-.4-3.2.4-3.2 2 0 1.2 1 2.1 2.4 2.1 1.6 0 2.7-1.1 2.7-3V2.8h4Z"/></svg>',
    bl: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M6.8 8.3h10.4c2.6 0 4.6 2 4.6 4.5v3.8c0 2.5-2 4.5-4.6 4.5H6.8c-2.6 0-4.6-2-4.6-4.5v-3.8c0-2.5 2-4.5 4.6-4.5Zm2.1-6 2.3 3.8h1.6l2.3-3.8 1.3 1.2-1.4 2.6H18v2H6v-1.9h3.7l-1.4-2.6 1.3-1.3ZM8.1 12c-1.3 0-2.3 1-2.3 2.3s1 2.3 2.3 2.3 2.3-1 2.3-2.3S9.4 12 8.1 12Zm7.8 0c-1.3 0-2.3 1-2.3 2.3s1 2.3 2.3 2.3 2.3-1 2.3-2.3-1-2.3-2.3-2.3Z"/></svg>',
    www: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 9h-3.1a15.5 15.5 0 0 0-1.3-5.8A8 8 0 0 1 18.9 11ZM12 4.2c.9 1.2 1.9 3.6 2.1 6.8h-4.2c.2-3.2 1.2-5.6 2.1-6.8ZM8.5 5.2A15.5 15.5 0 0 0 7.2 11H5.1a8 8 0 0 1 3.4-5.8ZM5.1 13h2.1a15.5 15.5 0 0 0 1.3 5.8A8 8 0 0 1 5.1 13ZM12 19.8c-.9-1.2-1.9-3.6-2.1-6.8h4.2c-.2 3.2-1.2 5.6-2.1 6.8Zm3.5-1A15.5 15.5 0 0 0 16.8 13h2.1a8 8 0 0 1-3.4 5.8Z"/></svg>'
  };
  function initChannels() {
    var box = $('#channelTiles'); if (!box) return;
    var toneMap = { wechat: 'green', qq: 'blue', douyin: 'dark', bilibili: 'pink', site: 'paper' };
    var list = (DATA.channels || []).filter(function (c) { return c.id !== 'github'; });
    box.innerHTML = list.map(function (c) { var tone = toneMap[c.id] || 'paper'; var icon = CHAN_SVG[String(c.code || '').toLowerCase()] || esc(c.code); var top = '<span class="chan-top"><span class="chan-code is-icon">' + icon + '</span><span>' + esc(c.cn) + '</span><span class="chan-arrow">↗</span></span>'; var body = '<strong>' + esc(c.label) + '<small>' + esc(c.handle) + '</small></strong>'; if (c.id === 'wechat' || c.id === 'qq') return '<button type="button" class="chan tone-' + tone + '" data-qr="' + c.id + '" aria-label="打开' + c.label + '二维码">' + top + body + '</button>'; return '<a class="chan tone-' + tone + '" href="' + esc(c.url) + '"' + (c.id === 'site' ? '' : ' target="_blank" rel="noopener"') + '>' + top + body + '</a>'; }).join('');
    box.addEventListener('click', function (e) { var q = e.target.closest('[data-qr]'); if (q) openQr(q.dataset.qr); });
  }
  function initClock() {
    var el = $('#clock'); if (!el) return;
    function tick() { try { el.textContent = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()) + ' CST'; } catch (e) { el.textContent = '--:--:-- CST'; } }
    tick(); setInterval(tick, 1000);
  }
  function initReveal() {
    var els = $$('[data-reveal]'); if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { threshold: .05, rootMargin: '0px 0px -4% 0px' });
    els.forEach(function (el) { io.observe(el); });
    // ensure elements already inside the viewport are revealed after the gate closes
    els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) setTimeout(function () { el.classList.add('is-in'); }, 80); });
  }
  function initDock() {
    var links = $$('#dock a'), ids = ['home', 'work', 'atlas', 'capabilities', 'contact'];
    function set(id) { links.forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === id); }); }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) set(en.target.id); }); }, { rootMargin: '-38% 0px -54% 0px', threshold: 0 });
      ids.forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
    links.forEach(function (a) { a.addEventListener('click', function () { set(a.dataset.nav); }); });
  }
  function initCopy() { $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { copyVal(b.dataset.copy); }); }); }
  function initArt() {
    var dialog = $('#artDialog'), img = $('#artImage'), cards = $$('.art-card');
    if (!dialog || !img || !cards.length) return;
    var art = [
      { src: 'assets/img/gen/keyvisual.webp', title: '决战前夜', en: 'THE EVE OF BATTLE', desc: '燃烧的都城，回眸的军官，一场还没落下的远征。', alt: '银发军官回眸站在燃烧的哥特式都城前，天空有飞艇、青色魔法与金色光环' },
      { src: 'assets/img/gen/mad-dog-boot.webp', title: '狂犬检录', en: 'MAD DOG PROTOCOL', desc: '失控的笑与青蓝电弧，一张把情绪推到边缘的战斗速写。', alt: '银发军官露出失控的狂笑，身后是红色天空、破碎的哥特教堂与青蓝电弧' },
      { src: 'assets/img/gen/imperial-capital.webp', title: '王都上空', en: 'THE IMPERIAL CAPITAL', desc: '尖塔、飞艇与金色光环，为整套界面定下气压和颜色。', alt: '黄昏里的哥特式帝国都城，尖塔、飞艇、列车高架桥与天空中的金色光环' },
      { src: 'assets/img/gen/field-desk.webp', title: '兵棋推演', en: 'KRIEGSSPIEL', desc: '星盘、烛火、计算球和一张旧地图：每个坐标都对应着时间。', alt: '烛火下的作战书桌，摆着星盘、计算球、军帽、勋章、旧地图与钢笔' }
    ];
    var idx = 0, lastFocus = null;
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function show(i) {
      idx = (i + art.length) % art.length; var a = art[idx];
      img.src = a.src; img.alt = a.alt;
      $('#artCount').textContent = pad(idx + 1) + ' / ' + pad(art.length);
      $('#artDialogEn').textContent = a.en;
      $('#artDialogTitle').textContent = a.title;
      $('#artDialogDesc').textContent = a.desc;
      cards.forEach(function (c) { c.classList.toggle('is-current', Number(c.dataset.art) === idx); });
    }
    function open(i, opener) {
      lastFocus = opener || document.activeElement; show(i);
      if (!dialog.open) { dialog.showModal(); document.body.classList.add('art-open'); }
      var closeBtn = $('#artClose'); if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
    cards.forEach(function (c) { c.addEventListener('click', function () { open(Number(c.dataset.art), c); }); });
    $('#artPrev').addEventListener('click', function () { show(idx - 1); });
    $('#artNext').addEventListener('click', function () { show(idx + 1); });
    $('#artClose').addEventListener('click', function () { if (dialog.open) dialog.close(); });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog && dialog.open) dialog.close(); });
    dialog.addEventListener('close', function () {
      document.body.classList.remove('art-open');
      if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus({ preventScroll: true }); } catch (e) { try { lastFocus.focus(); } catch (e2) {} } }
    });
    var sx = null;
    img.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    img.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 42) show(idx + (e.clientX < sx ? 1 : -1)); sx = null; });
    show(0);
  }

  /* ══════════════ 7. BOOTSTRAP ══════════════ */
  var pageInited = false;
  function initPage() {
    if (pageInited) return; pageInited = true;
    initPage.parts = [];
    try { initReveal(); } catch (e) { console.error('reveal', e); }
    try { initHero(); } catch (e) { console.error('hero', e); }
    try { initWork(); } catch (e) { console.error('work', e); }
    try { initArchive(); } catch (e) { console.error('archive', e); }
    try { initAtlas(); } catch (e) { console.error('atlas', e); }
    try { initCap(); } catch (e) { console.error('cap', e); }
    try { initChannels(); } catch (e) { console.error('channels', e); }
    try { initClock(); } catch (e) {}
    try { initDock(); } catch (e) {}
    try { initCopy(); } catch (e) {}
    try { initArt(); } catch (e) { console.error('art', e); }
    try { initDialogs(); } catch (e) {}
    if (location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target) setTimeout(function () { target.scrollIntoView({ behavior: 'instant', block: 'start' }); }, 60); }
  }
  function boot() {
    var page = $('#page'); if (page) page.inert = true;
    setupMusic();
    if (document.documentElement.classList.contains('skip-pre') || /(?:[?&])skipboot=1(?:&|$)/.test(location.search)) { skipPreload(); return; }
    document.body.classList.add('is-loading'); setupPreload();
  }
  window.__lab = { get state() { return { ready: enterGame.ready, entered: enterGame.entered, progress: enterGame.progress, assetsReady: enterGame.assetsReady, preDone: enterGame.done, filter: currentFilter, atlasSel: atlas.sel, atlasFilter: atlas.filter }; }, openFolio: openFolio, enter: enterSite, setRot: function (v) { if (window.__hero) window.__hero.setRot(v); }, atlasPanel: atlasPanel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
