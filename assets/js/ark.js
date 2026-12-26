/* ══════════════════════════════════════════════════════════════════
   PASSLIFE // 02 — OPERATOR TERMINAL  ·  v5 interaction layer
   No dependencies. All content is rendered from assets/js/content.js
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = (n, l) => String(n).padStart(l || 2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const isReduce = () => !!(reduceMQ && reduceMQ.matches);
  const fineMQ = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };

  const D = window.SITE_DATA;
  if (!D) { console.error('[ark] SITE_DATA missing'); document.body.classList.remove('is-booting'); const b = $('#boot'); if (b) b.hidden = true; return; }

  const works = (D.works || []).slice();
  const archive = (D.archive || []).slice();
  const modules = (D.modules || []).slice();
  const channels = (D.channels || []).slice();
  const FEATURED = works.length;

  // One flat, normalised list of all 20 repositories (used by map + modal).
  const ALL = works.map((w) => Object.assign({}, w, {
    type: 'work', displayTitle: w.cn, lead: w.tagline, desc: w.brief,
    repoNo: (w.no || '').replace('.', ''), live: w.live || '', stack: w.stack || [], bullets: w.bullets || []
  })).concat(archive.map((a) => Object.assign({}, a, {
    type: 'archive', title: a.name, displayTitle: a.cn, lead: a.line,
    desc: '公开仓库，完整源代码、提交记录与使用说明收录在 GitHub。',
    category: 'PUBLIC REPOSITORY / ARCHIVE', repoNo: (a.no || '').replace('.', ''), live: '',
    stack: [a.lang, 'GitHub Repository'], bullets: [], role: 'OPEN SOURCE PROJECT', art: null
  })));

  const page = $('#page');
  const html = document.documentElement;
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-show'), 2300);
  }

  /* ────────────────────────── BOOT ────────────────────────── */
  let bootDone = false;
  let bootSkip = null;
  function initBoot() {
    const boot = $('#boot'), pct = $('#bootPct'), bar = $('#bootBar'), status = $('#bootStatus'), step = $('#bootStep'), flash = $('#bootFlash'), btn = $('#bootEnter');
    if (!boot) { bootDone = true; html.dataset.ready = 'true'; document.body.classList.remove('is-booting'); return; }
    const qs = new URLSearchParams(location.search);
    const instant = qs.get('skipboot') === '1' || isReduce();
    let timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    function immediate() {
      if (bootDone) return;
      bootDone = true; clearTimers();
      boot.hidden = true; boot.setAttribute('aria-hidden', 'true'); boot.classList.add('is-leaving');
      document.body.classList.remove('is-booting'); if (page) page.inert = false;
      html.dataset.ready = 'true';
    }
    function finish(fast) {
      if (bootDone) return;
      bootDone = true; clearTimers();
      if (!isReduce()) flash && flash.classList.add('is-on');
      const wait = fast ? 160 : 470;
      later(() => {
        boot.classList.add('is-leaving');
        document.body.classList.remove('is-booting');
        if (page) page.inert = false;
        html.dataset.ready = 'true';
        boot.setAttribute('aria-hidden', 'true');
      }, wait);
      later(() => { boot.hidden = true; }, wait + 660);
    }
    bootSkip = () => finish(true);

    if (instant) { immediate(); return; }
    if (page) page.inert = true;

    const steps = [
      [0, 'STALKING PREY // 锁定猎物', 'PHASE 01 / 05'],
      [8, 'SCENT OF BLOOD // 嗅到血腥', 'PHASE 02 / 05'],
      [36, 'RIPPING THE LEASH // 扯断缰绳', 'PHASE 03 / 05'],
      [70, 'MAD DOG PROTOCOL // 狂犬协议', 'PHASE 04 / 05'],
      [88, 'NO GODS. NO MERCY. // 无神，无赦', 'PHASE 05 / 05'],
      [100, 'UNLEASH THE HOUND // 放犬', 'LOCKED']
    ];
    const dur = 3200, start = performance.now();
    let last = -1, lastPhase = 0;
    /* Deliberately irregular hunting curve: the loader creeps, lunges, freezes,
       then bites forward to the next checkpoint. It should feel rabid, not smooth. */
    function bite(t) {
      const segs = [
        [0.00, 0.00, 0.14, 0.09], [0.14, 0.09, 0.22, 0.09],
        [0.22, 0.09, 0.27, 0.37], [0.27, 0.37, 0.46, 0.41],
        [0.46, 0.41, 0.49, 0.72], [0.49, 0.72, 0.63, 0.74],
        [0.63, 0.74, 0.67, 0.77], [0.67, 0.77, 0.71, 0.78],
        [0.71, 0.78, 0.75, 0.95], [0.75, 0.95, 0.86, 0.97],
        [0.86, 0.97, 0.89, 1.00], [0.89, 1.00, 1.00, 1.00]
      ];
      for (const [a, va, b, vb] of segs) {
        if (t <= b) { const k = (t - a) / (b - a); const e = k * k * (3 - 2 * k); return va + (vb - va) * e; }
      }
      return 1;
    }
    function frame(now) {
      if (bootDone) return;
      const t = Math.min(1, (now - start) / dur);
      const p = Math.round(bite(t) * 100);
      if (p !== last) {
        last = p;
        pct.textContent = pad(p); bar.style.width = p + '%';
        let s = steps[0]; for (const st of steps) if (p >= st[0]) s = st;
        status.textContent = s[1]; step.textContent = s[2];
        const ph = p >= 100 ? 5 : (p >= 86 ? 4 : (p >= 70 ? 3 : (p >= 36 ? 2 : 1)));
        if (ph !== lastPhase) { lastPhase = ph; boot.dataset.phase = String(ph); }
      }
      if (t < 1) requestAnimationFrame(frame); else finish(false);
    }
    boot.dataset.phase = '1';
    requestAnimationFrame(frame);
    if (btn) btn.addEventListener('click', () => finish(true));
    document.addEventListener('keydown', (e) => { if (!bootDone && boot && !boot.hidden && (e.key === 'Escape' || e.key === 'Enter') && !(e.target && e.target.closest && e.target.closest('#bootEnter'))) finish(true); });
  }

  /* ────────────────────────── CHROME ────────────────────────── */
  let menuOpen = false;
  function initChrome() {
    // clock
    const clock = $('#clock');
    const tick = () => { if (!clock) return; try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Shanghai', hour12: false }); } catch (e) { clock.textContent = new Date().toTimeString().slice(0, 8); } };
    tick(); setInterval(tick, 1000);

    // scroll progress / topbar / active nav
    const topbar = $('#topbar'), bar = $('#scrollBar'), sections = $$('main [data-section]');
    const navEls = $$('[data-nav]');
    let current = 'home';
    function setActive(id) {
      if (id === current) return;
      current = id;
      navEls.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
    }
    setActive('records'); setActive('home'); navEls.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === 'home'));
    let ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset || 0;
        const max = Math.max(1, html.scrollHeight - window.innerHeight);
        if (bar) bar.style.width = Math.min(100, y / max * 100).toFixed(2) + '%';
        if (topbar) topbar.classList.toggle('is-scrolled', y > 28);
        let cur = current;
        const marker = window.innerHeight * 0.44;
        for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= marker && r.bottom > marker) cur = s.id; }
        if (y < 50) cur = 'home';
        setActive(cur);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    // mobile menu
    const menu = $('#mobileMenu'), menuBtn = $('#menuBtn'), mmClose = $('#mmClose');
    function openMenu() {
      if (!menu || menuOpen) return;
      menuOpen = true; menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); menu.inert = false;
      if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'true'); }
      document.body.classList.add('menu-open');
      // Make sure the panel has become visible before moving focus into it.
      menu.getBoundingClientRect();
      const focusFirst = () => { if (!menuOpen) return; const first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true }); };
      focusFirst();
      requestAnimationFrame(() => requestAnimationFrame(focusFirst));
      setTimeout(focusFirst, 90);
    }
    function closeMenu(restore) {
      if (!menu || !menuOpen) return;
      menuOpen = false; menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); menu.inert = true;
      if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); if (restore) menuBtn.focus({ preventScroll: true }); }
      document.body.classList.remove('menu-open');
    }
    if (menu) menu.inert = true;
    if (menuBtn) menuBtn.addEventListener('click', () => { menuOpen ? closeMenu(true) : openMenu(); });
    if (mmClose) mmClose.addEventListener('click', () => closeMenu(true));
    $$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => closeMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !menuOpen) return;
      if ($('#folio') && $('#folio').classList.contains('is-open')) return;
      closeMenu(true);
    });
    window.__arkCloseMenu = closeMenu;

    // reveal
    const reveals = $$('[data-reveal]');
    if (isReduce() || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach((el) => io.observe(el));
    }

    // v7: pointer parallax removed. The key visual is a composed still image;
    // it no longer shifts or tilts whenever the cursor crosses the page.
  }

  /* ────────────────────────── CHANNELS ────────────────────────── */
  function initChannels() {
    const grid = $('#channelGrid'), count = $('#channelCount');
    if (!grid) return;
    const list = channels.map((c) => c.id === 'site' ? Object.assign({}, c, { state: 'linked', url: c.url || (location.origin + '/') }) : c);
    const linked = list.filter((c) => c.state === 'linked' && c.url).length;
    if (count) count.textContent = pad(linked) + ' / ' + pad(list.length) + ' LINKED';
    grid.innerHTML = list.map((c) => {
      const site = c.id === 'site';
      const isLinked = c.state === 'linked' && !!c.url;
      const cls = 'channel' + (isLinked ? '' : ' is-pending') + (site ? ' is-site' : '') + (c.tone ? ' tone-' + c.tone : '');
    const handle = isLinked ? (c.handle || String(c.url).replace(/^https?:\/\//, '')) : (c.handle || '待号主绑定');
      const inner = `<span class="ch-code">${esc(c.code || '')}</span><span class="ch-body"><span class="ch-top"><b class="ch-label">${esc(c.label || '')}</b><span class="ch-cn">${esc(c.cn || '')}</span></span><span class="ch-handle">${esc(handle)}</span></span><span class="ch-mark">${isLinked ? 'LINKED' : '待绑定'}</span>`;
      if (isLinked) return `<a class="${cls}" href="${esc(site ? (location.origin + '/') : c.url)}"${site ? '' : ' target="_blank" rel="noopener"'}>${inner}</a>`;
      return `<div class="${cls}" role="group" aria-label="${esc(c.label || '')} 待绑定">${inner}</div>`;
    }).join('');
  }

  /* ────────────────────────── RECORDS DECK + LEDGER ────────────────────────── */
  let openFolioById = () => {};
  function initRecords() {
    const deck = $('#deck'), cardsWrap = $('#deckCards'), dotsWrap = $('#recDots');
    if (!deck || !cardsWrap) return;
    const art = (kind) => { try { return window.makeArt ? window.makeArt(kind) : ''; } catch (e) { return ''; } };
    cardsWrap.innerHTML = works.map((w, i) => `<button class="dcard" type="button" data-i="${i}" tabindex="-1" aria-label="${esc(w.cn + '，' + w.title + '。按回车打开完整档案')}">
      <span class="dcard-inner">
        <span class="dcard-art">${art(w.art)}<span class="dcard-ghost" aria-hidden="true">${esc((w.no || '').replace('.', ''))}</span><span class="dcard-shade"></span>
          <span class="dcard-top"><span class="dcard-no"><b>${esc(w.no)}</b><span>${esc(w.category)}</span></span>${w.live ? '<em class="dcard-live">● LIVE</em>' : ''}</span>
        </span>
        <span class="dcard-info"><span class="dcard-name">${esc(w.title)}<b>↗</b></span><span class="dcard-cn">${esc(w.cn + ' — ' + w.tagline)}</span></span>
      </span>
    </button>`).join('');
    if (dotsWrap) dotsWrap.innerHTML = works.map((w, i) => `<button type="button" role="tab" data-i="${i}" aria-label="${esc('查看作品 ' + w.cn)}" aria-selected="false"></button>`).join('');

    const cards = $$('.dcard', cardsWrap);
    const dots = dotsWrap ? $$('button', dotsWrap) : [];
    const recNo = $('#recNo'), recRepo = $('#recRepo'), recKind = $('#recKind'), recTitle = $('#recTitle'), recTag = $('#recTag'), recBrief = $('#recBrief'), recTags = $('#recTags'), recLink = $('#recLink'), recOpen = $('#recOpen');
    let active = 0, drag = null, suppressClick = false;

    function resetTilt() { cards.forEach((c) => { const inn = $('.dcard-inner', c); if (inn) { inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--ry', '0deg'); } }); }
    function frameDeck() {
      const n = works.length;
      cards.forEach((el, i) => {
        let d = (i - active + n) % n; if (d > n / 2) d -= n;
        const a = Math.abs(d);
        let transform = 'translate(-50%,-50%) translateZ(-520px) scale(.5)', opacity = '0';
        if (d === 0) { transform = 'translate(-50%,-50%) translateX(0) translateZ(0) rotateY(0deg) scale(1)'; opacity = '1'; }
        else if (d === 1) { transform = 'translate(-50%,-50%) translateX(56%) translateZ(-150px) rotateY(-27deg) scale(.84)'; opacity = '.68'; }
        else if (d === -1) { transform = 'translate(-50%,-50%) translateX(-56%) translateZ(-150px) rotateY(27deg) scale(.84)'; opacity = '.68'; }
        else if (d === 2) { transform = 'translate(-50%,-50%) translateX(98%) translateZ(-330px) rotateY(-36deg) scale(.67)'; opacity = '.30'; }
        else if (d === -2) { transform = 'translate(-50%,-50%) translateX(-98%) translateZ(-330px) rotateY(36deg) scale(.67)'; opacity = '.30'; }
        el.style.transform = transform;
        el.style.opacity = opacity;
        el.style.zIndex = String(30 - a * 2);
        el.classList.toggle('is-active', d === 0);
        el.style.pointerEvents = a > 2 ? 'none' : 'auto';
        el.tabIndex = d === 0 ? 0 : -1;
        el.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
        if (d === 0) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
      });
      resetTilt();
      dots.forEach((b, i) => { const on = i === active; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
      const w = works[active];
      if (recNo) recNo.textContent = pad(active + 1);
      if (recRepo) recRepo.textContent = w.title;
      if (recKind) recKind.textContent = w.category;
      if (recTitle) recTitle.textContent = w.cn;
      if (recTag) recTag.textContent = w.tagline;
      if (recBrief) recBrief.textContent = w.brief;
      if (recTags) recTags.innerHTML = (w.stack || []).slice(0, 5).map((s) => `<span>${esc(s)}</span>`).join('');
      if (recLink) { recLink.href = w.live || w.repo || '#'; recLink.target = '_blank'; recLink.rel = 'noopener'; const sp = recLink.querySelector('span'); if (sp) sp.textContent = w.live ? '在线体验' : '查看源码'; }
      if (recOpen) recOpen.onclick = () => openFolioById(w.id);
    }
    function go(delta) { const n = works.length; active = (active + delta + n) % n; frameDeck(); }
    function select(i) { active = (i + works.length) % works.length; frameDeck(); }
    window.__arkDeck = { next: () => go(1), prev: () => go(-1), select, get active() { return active; } };

    const prev = $('#recPrev'), next = $('#recNext');
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    // v7: real pointer hit-testing on cards rotated inside a preserve-3d context
    // is unreliable (Chrome returns the deck background under the visible flank).
    // Plain 2D hit zones over the left/right exposed card flanks make clicking
    // a side card dependable on every engine, while keeping the active card
    // itself fully clickable.
    const hotPrev = $('#deckHotPrev'), hotNext = $('#deckHotNext');
    if (hotPrev) hotPrev.addEventListener('click', () => go(-1));
    if (hotNext) hotNext.addEventListener('click', () => go(1));
    dots.forEach((b) => b.addEventListener('click', () => select(Number(b.dataset.i))));

    cards.forEach((el) => {
      el.addEventListener('click', (e) => {
        if (suppressClick) { e.preventDefault(); return; }
        e.preventDefault();
        const i = Number(el.dataset.i);
        if (i === active) { openFolioById(works[active].id); } else { select(i); }
      });
    });
    deck.addEventListener('keydown', (e) => {
      if (e.target && e.target.closest && e.target.closest('.dcard') && (e.key === 'Enter' || e.key === ' ')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'Home') { e.preventDefault(); select(0); }
      else if (e.key === 'End') { e.preventDefault(); select(works.length - 1); }
      else if (e.key === 'Enter' && (e.target === deck || e.target.classList.contains('dcard'))) { e.preventDefault(); openFolioById(works[active].id); }
    });
    deck.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button !== 0) return;
      if (e.target.closest && e.target.closest('.deck-hot')) return;
      // v7: do NOT capture the pointer on pointerdown. Capturing here retargeted
      // the subsequent `click` to the deck itself, so clicking a side card did
      // nothing and only dragging could switch cards. Capture starts only when
      // a real drag begins.
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, captured: false };
    });
    deck.addEventListener('pointermove', (e) => {
      const rect = deck.getBoundingClientRect();
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          drag.moved = true; suppressClick = true;
          if (!drag.captured) { drag.captured = true; try { deck.setPointerCapture(e.pointerId); } catch (err) {} }
          deck.style.transform = `translateX(${Math.max(-22, Math.min(22, dx * .12))}px)`;
        }
      }
    }, { passive: true });
    function endDrag(e) {
      if (!drag) return;
      const d = drag; drag = null; deck.style.transform = '';
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (d.moved && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      setTimeout(() => { suppressClick = false; }, 40);
      if (d.captured) { try { deck.releasePointerCapture(d.id); } catch (err) {} }
    }
    deck.addEventListener('pointerup', endDrag);
    deck.addEventListener('pointercancel', () => { drag = null; suppressClick = false; deck.style.transform = ''; });
    deck.addEventListener('pointerleave', () => { if (!drag) resetTilt(); });
    frameDeck();

    // ledger
    const ledger = $('#ledgerList');
    if (ledger) ledger.innerHTML = archive.map((a) => `<a class="ledger-row" href="${esc(a.repo || '#')}" target="_blank" rel="noopener">
      <span class="lr-no">${esc(a.no || '')}</span>
      <span class="lr-name"><b>${esc(a.name || '')}</b><em>${esc(a.cn || '')}</em></span>
      <span class="lr-line">${esc(a.line || '')}</span>
      <span class="lr-lang" data-lang="${esc(a.langKey || 'none')}"><i></i>${esc(a.lang || '—')}</span>
      <span class="lr-arrow">↗</span>
    </a>`).join('');
  }

  /* ────────────────────────── MODULES ────────────────────────── */
  function initModules() {
    const list = $('#modList'); if (!list) return;
    list.innerHTML = modules.map((m) => `<article class="mod-row">
      <div class="mr-no">${esc(m.no || '')}</div>
      <div class="mr-main">
        <div class="mr-head"><h3 class="mr-title">${esc(m.name || '')}</h3><span class="mr-en">${esc(m.en || '')}</span><b class="mr-count">${pad(m.count || (m.items || []).length)}<small>BUILDS</small></b></div>
        <p class="mr-line">${esc(m.line || '')}</p>
        <div class="mr-tags">${(m.items || []).map((it) => `<span class="mr-tag">${esc(it)}</span>`).join('')}</div>
      </div>
    </article>`).join('');
  }

  /* ────────────────────────── NEURAL CANVAS ────────────────────────── */
  function initNeural() {
    const canvas = $('#neuralCanvas'); if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const stage = canvas.parentElement;
    const hoverLabel = $('#neuralHover');
    const rings = [
      { r: 0.29, n: 2, s: 0.060, o: -0.35 },
      { r: 0.535, n: 4, s: -0.040, o: 0.52 },
      { r: 0.765, n: 6, s: 0.026, o: 0.05 },
      { r: 0.985, n: 8, s: -0.018, o: 0.22 }
    ];
    const nodes = []; let idx = 0;
    rings.forEach((rg, ri) => { for (let j = 0; j < rg.n; j++) { nodes.push({ idx, ring: ri, j, r: rg.r, speed: rg.s, offset: rg.o + j * Math.PI * 2 / rg.n }); idx++; } });
    const BRIDGES = [[0, 2], [1, 5], [2, 6], [4, 9], [6, 10], [8, 14], [10, 15], [12, 16], [14, 19], [3, 7], [5, 11], [9, 17]];
    let W = 320, H = 360, dpr = 1, cx = 160, cy = 185, R = 140, pos = [], active = 0, hover = -1, visible = true, raf = 0, running = false, lastNow = performance.now(), t = 0;

    function computePos(timeSec) {
      pos = nodes.map((n) => {
        const a = n.offset + timeSec * n.speed;
        return [cx + Math.cos(a) * R * n.r * 1.26, cy + Math.sin(a) * R * n.r * 0.92];
      });
    }
    function resize() {
      const rect = stage.getBoundingClientRect();
      W = Math.max(280, rect.width); H = Math.max(280, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W * 0.5; cy = H * 0.51; R = Math.min(W * 0.43, H * 0.445);
      draw();
    }
    function rgba(rgb, a) { return `rgba(${rgb},${a})`; }
    function draw() {
      computePos(t);
      ctx.clearRect(0, 0, W, H);
      // global glow field
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
      bg.addColorStop(0, 'rgba(22,102,124,.22)'); bg.addColorStop(.55, 'rgba(8,39,53,.12)'); bg.addColorStop(1, 'rgba(4,9,13,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // radar rings
      ctx.lineWidth = 1;
      rings.forEach((rg) => { ctx.beginPath(); ctx.ellipse(cx, cy, R * rg.r * 1.26, R * rg.r * 0.92, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(105,230,255,.11)'; ctx.stroke(); });
      ctx.save(); ctx.setLineDash([3, 7]); ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.04, R * 1.04 * 0.79, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,198,61,.17)'; ctx.stroke(); ctx.restore();
      // axis lines
      ctx.beginPath(); ctx.moveTo(cx - R * 1.16, cy); ctx.lineTo(cx + R * 1.16, cy); ctx.moveTo(cx, cy - R * 0.96); ctx.lineTo(cx, cy + R * 0.96); ctx.strokeStyle = 'rgba(105,230,255,.10)'; ctx.stroke();
      // tick ring
      for (let i = 0; i < 56; i++) {
        const a = i / 56 * Math.PI * 2;
        const r1 = R * 0.405, r2 = R * (i % 7 === 0 ? 0.455 : 0.43);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1 * 1.26, cy + Math.sin(a) * r1 * 0.92); ctx.lineTo(cx + Math.cos(a) * r2 * 1.26, cy + Math.sin(a) * r2 * 0.92); ctx.strokeStyle = i % 7 === 0 ? 'rgba(255,198,61,.42)' : 'rgba(105,230,255,.22)'; ctx.stroke();
      }
      // radar sweep
      if (!isReduce()) {
        const sa = (t * 0.32) % (Math.PI * 2);
        for (let k = 0; k < 10; k++) {
          const a = sa - k * 0.035;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R * 1.26, cy + Math.sin(a) * R * 0.92);
          ctx.strokeStyle = `rgba(105,230,255,${0.028 * (10 - k)})`; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sa) * R * 1.26, cy + Math.sin(sa) * R * 0.92); ctx.strokeStyle = 'rgba(105,230,255,.34)'; ctx.lineWidth = 1; ctx.stroke();
      }
      // radial bridges
      ctx.lineWidth = 1;
      BRIDGES.forEach(([a, b]) => {
        const hot = active === a || active === b;
        ctx.beginPath(); ctx.moveTo(pos[a][0], pos[a][1]); ctx.lineTo(pos[b][0], pos[b][1]);
        ctx.strokeStyle = hot ? 'rgba(105,230,255,.5)' : 'rgba(105,230,255,.13)'; if (!hot) ctx.setLineDash([3, 5]); else ctx.setLineDash([]); ctx.stroke(); ctx.setLineDash([]);
      });
      for (let i = 0; i < nodes.length - 1; i++) {
        if (nodes[i].ring === nodes[i + 1].ring) continue;
        if (BRIDGES.some(([a, b]) => (a === i && b === i + 1) || (b === i && a === i + 1))) continue;
        const d = Math.hypot(pos[i][0] - pos[i + 1][0], pos[i][1] - pos[i + 1][1]);
        if (d < R * .5) { ctx.beginPath(); ctx.moveTo(pos[i][0], pos[i][1]); ctx.lineTo(pos[i + 1][0], pos[i + 1][1]); ctx.strokeStyle = 'rgba(105,230,255,.075)'; ctx.stroke(); }
      }
      // ring orbit lines
      rings.forEach((rg, ri) => {
        const ids = nodes.filter((n) => n.ring === ri).map((n) => n.idx);
        ids.forEach((id, k) => {
          const j = ids[(k + 1) % ids.length];
          const hot = active === id || active === j;
          ctx.beginPath(); ctx.moveTo(pos[id][0], pos[id][1]); ctx.lineTo(pos[j][0], pos[j][1]);
          ctx.strokeStyle = hot ? 'rgba(255,198,61,.72)' : (ri % 2 ? 'rgba(255,198,61,.24)' : 'rgba(255,198,61,.33)');
          ctx.lineWidth = hot ? 1.5 : 1; ctx.stroke();
        });
      });
      // active link highlights to same-ring neighbours
      const an = nodes[active];
      const peer = nodes.filter((n) => n.ring === an.ring).map((n) => n.idx);
      peer.forEach((id) => { if (id !== active) { ctx.beginPath(); ctx.moveTo(pos[active][0], pos[active][1]); ctx.lineTo(pos[id][0], pos[id][1]); ctx.strokeStyle = 'rgba(255,198,61,.28)'; ctx.lineWidth = 1; ctx.stroke(); } });

      // nodes
      nodes.forEach((n) => {
        const [x, y] = pos[n.idx];
        const isWork = n.idx < FEATURED;
        const col = isWork ? '255,198,61' : '105,230,255';
        const isActive = n.idx === active, isHover = n.idx === hover;
        if (isActive) {
          const pulse = isReduce() ? 0 : Math.sin(t * 4.2) * 2.2;
          ctx.beginPath(); ctx.arc(x, y, 19 + pulse, 0, Math.PI * 2); ctx.fillStyle = rgba(col, .12); ctx.fill(); ctx.strokeStyle = rgba(col, .55); ctx.lineWidth = 1; ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 29 + pulse * 1.6, 0, Math.PI * 2); ctx.strokeStyle = rgba(col, .16); ctx.stroke();
        } else if (isHover) {
          ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.strokeStyle = rgba(col, .75); ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        const s = isActive ? 10 : (isWork ? 6.4 : 5.2);
        ctx.fillStyle = isActive ? `rgb(${col})` : rgba(col, isWork ? .94 : .82);
        if (isActive) { ctx.shadowColor = rgba(col, .8); ctx.shadowBlur = 20; }
        ctx.fillRect(-s / 2, -s / 2, s, s);
        if (isActive) { ctx.shadowBlur = 0; ctx.fillStyle = '#071013'; ctx.fillRect(-1.8, -1.8, 3.6, 3.6); }
        ctx.restore();
        ctx.font = '500 8px "JetBrains Mono", Consolas, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillStyle = isActive ? 'rgba(255,255,255,.92)' : rgba(col, isHover ? .95 : .58);
        ctx.fillText(pad(n.idx + 1), x, y + (isActive ? 18 : 10));
      });

      // corner hud words
      ctx.font = '500 7.5px "JetBrains Mono", Consolas, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(141,180,193,.6)';
      ctx.fillText('ORBIT A // 07 FEATURED', 14, H - 38);
      ctx.fillText('ORBIT B // 13 ARCHIVE', 14, H - 26);

      // active label tooltip
      const [ax, ay] = pos[active];
      const label = ALL[active].no + '  ' + ALL[active].title;
      ctx.font = '600 10px "JetBrains Mono", Consolas, monospace';
      const tw = ctx.measureText(label).width + 20, th = 24;
      let bx = ax - tw / 2, by = ay - 46;
      if (bx < 6) bx = 6; if (bx + tw > W - 6) bx = W - tw - 6;
      if (by < 24) by = ay + 28;
      ctx.beginPath(); ctx.moveTo(ax, ay - 12); ctx.lineTo(ax, by + th); ctx.strokeStyle = 'rgba(255,198,61,.55)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(5,10,14,.94)'; ctx.fillRect(bx, by, tw, th);
      ctx.strokeStyle = 'rgba(255,198,61,.72)'; ctx.lineWidth = 1; ctx.strokeRect(bx + .5, by + .5, tw - 1, th - 1);
      ctx.fillStyle = '#ffc63d'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, bx + 10, by + th / 2 + .5);
    }
    /* v7: the constellation is interactive, not a perpetual animation.
       It renders once on enter / selection / hover, then rests completely still. */
    function loop(now) {
      if (!visible) { running = false; raf = 0; return; }
      lastNow = now; draw();
      running = false; raf = 0;
    }
    function start() { if (running || isReduce() || !visible) return; running = true; lastNow = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    function updatePanel() {
      const r = ALL[active];
      const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
      set('#npGhost', r.repoNo); set('#npNo', r.no); set('#npKicker', r.category); set('#npTitle', r.title); set('#npCn', r.displayTitle); set('#npLead', r.lead); set('#npDesc', r.desc); set('#npLang', r.lang || '—'); set('#npType', r.type === 'work' ? 'FEATURED BUILD' : 'ARCHIVE REPO'); set('#npIndex', pad(active + 1) + ' / 20'); set('#npPos', pad(active + 1) + ' / 20');
      const tags = $('#npTags'); if (tags) tags.innerHTML = (r.stack || []).slice(0, 4).map((s) => `<span>${esc(s)}</span>`).join('');
      const repo = $('#npRepo'); if (repo) { repo.href = r.repo || '#'; repo.target = '_blank'; repo.rel = 'noopener'; }
      const open = $('#npOpen'); if (open) open.onclick = () => openFolioById(r.id);
    }
    function select(i, drawNow) {
      const n = ALL.length; active = ((i % n) + n) % n; updatePanel();
      if (isReduce() || drawNow) draw();
      if (!running && !isReduce()) draw();
    }
    function hitTest(e) {
      const r = canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; let best = -1, bd = 26;
      pos.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    let down = null;
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const hit = hitTest(e);
      if (hit !== hover) {
        hover = hit; canvas.style.cursor = hit >= 0 ? 'pointer' : 'crosshair';
        if (hoverLabel) hoverLabel.textContent = hit >= 0 ? ('TARGET // ' + ALL[hit].no + ' ' + ALL[hit].title) : 'HOVER A NODE';
        draw();
      }
    }, { passive: true });
    canvas.addEventListener('pointerleave', () => { hover = -1; canvas.style.cursor = 'crosshair'; if (hoverLabel) hoverLabel.textContent = 'HOVER A NODE'; draw(); });
    canvas.addEventListener('pointerdown', (e) => { if (e.button != null && e.button !== 0) return; down = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} });
    canvas.addEventListener('pointerup', (e) => {
      if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
      if (moved < 12) { const hit = hitTest(e); if (hit >= 0) select(hit, true); }
    });
    canvas.addEventListener('pointercancel', () => { down = null; });
    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(active + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); select(0); }
      else if (e.key === 'End') { e.preventDefault(); select(ALL.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFolioById(ALL[active].id); }
    });
    const npPrev = $('#npPrev'), npNext = $('#npNext');
    if (npPrev) npPrev.addEventListener('click', () => select(active - 1));
    if (npNext) npNext.addEventListener('click', () => select(active + 1));

    if ('ResizeObserver' in window) { try { new ResizeObserver(resize).observe(stage); } catch (e) {} }
    window.addEventListener('resize', resize, { passive: true });
    if (isReduce()) { resize(); select(0); draw(); }
    else {
      resize(); updatePanel();
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => { entries.forEach((en) => { visible = en.isIntersecting; if (visible) start(); else stop(); }); }, { threshold: 0.06 });
        io.observe(stage);
      } else { start(); }
    }
    window.__arkNeural = { select, next: () => select(active + 1), prev: () => select(active - 1), get active() { return active; } };
  }

  /* ────────────────────────── FOLIO MODAL ────────────────────────── */
  let folioIsOpen = false, lastFocus = null;
  function archiveArt(rec) {
    const rgb = rec.langKey === 'javascript' ? '255,198,61' : rec.langKey === 'csharp' ? '176,149,255' : '105,230,255';
    const initials = (rec.title || '??').slice(0, 2).toUpperCase();
    const n = rec.repoNo || 'A.00';
    return `<svg class="art-svg" viewBox="0 0 600 420" role="img" aria-label="${esc(rec.title)} 档案图形">
      <defs><pattern id="ag" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="rgba(238,236,228,.07)" stroke-width="1"/></pattern><linearGradient id="af" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(${rgb},.22)"/><stop offset="1" stop-color="rgba(${rgb},0)"/></linearGradient></defs>
      <rect x="0" y="0" width="600" height="420" fill="url(#ag)"/><rect x="36" y="34" width="528" height="352" fill="none" stroke="rgba(${rgb},.35)"/><rect x="36" y="34" width="528" height="352" fill="url(#af)"/>
      <circle cx="430" cy="180" r="112" fill="none" stroke="rgba(${rgb},.32)" stroke-dasharray="4 8"/><circle cx="430" cy="180" r="80" fill="none" stroke="rgba(${rgb},.45)"/><circle cx="430" cy="180" r="4" fill="rgb(${rgb})"/>
      <path d="M60 356h120l18-24h64M60 376h250" stroke="rgba(${rgb},.6)" fill="none"/>
      <text x="58" y="82" fill="rgb(${rgb})" font-size="12" letter-spacing="2">ARCHIVE // ${esc(n)}</text>
      <text x="58" y="220" fill="rgba(238,236,228,.9)" font-size="118" font-family="Barlow Condensed, sans-serif" font-weight="800">${esc(initials)}</text>
      <text x="60" y="262" fill="rgba(238,236,228,.72)" font-size="14" font-family="JetBrains Mono, monospace">${esc(rec.title)}</text>
      <text x="60" y="288" fill="rgba(${rgb},.85)" font-size="11" font-family="JetBrains Mono, monospace">${esc(rec.lang || '')} / PUBLIC REPOSITORY</text>
      <text x="568" y="82" text-anchor="end" fill="rgba(238,236,228,.55)" font-size="10" font-family="JetBrains Mono, monospace">P.L-02 // FIELD ARCHIVE</text>
      <g transform="translate(60,304)" fill="rgba(${rgb},.75)"><rect width="34" height="5"/><rect x="40" width="12" height="5" opacity=".55"/><rect x="58" width="6" height="5" opacity=".35"/></g>
      <text x="568" y="368" text-anchor="end" fill="rgba(238,236,228,.42)" font-size="9" font-family="JetBrains Mono, monospace">ORIGINAL VECTOR // 2026.12</text>
    </svg>`;
  }
  function initFolio() {
    const folio = $('#folio'), dialog = $('#folioDialog'), content = $('#folioContent'), closeBtn = $('#folioClose'), back = $('#folioBack');
    if (!folio || !dialog || !content) return;
    function build(rec) {
      const isWork = rec.type === 'work';
      const artMarkup = isWork ? (window.makeArt ? window.makeArt(rec.art) : '') : archiveArt(rec);
      const notes = isWork && rec.bullets && rec.bullets.length ? `<div class="f-notes"><h4>FIELD NOTES // 实弹记录</h4><ul>${rec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>` : (isWork ? '' : `<div class="f-notes"><h4>ARCHIVE ENTRY // 收录说明</h4><ul><li>${esc(rec.line || '')}</li><li>完整源代码、使用方式与提交记录均在 GitHub 公开仓库中。</li></ul></div>`);
      const tags = (rec.stack || []).map((s) => `<span>${esc(s)}</span>`).join('');
      const primary = isWork ? (rec.live || rec.repo) : rec.repo;
      const primaryLabel = isWork ? (rec.live ? '在线体验 LIVE DEMO' : '查看源码仓库') : '前往 GitHub 仓库';
      const secondary = isWork && rec.live && rec.repo ? rec.repo : '';
      content.innerHTML = `<div class="folio-art">
          <div class="folio-arttop"><span>${isWork ? 'FIELD DOSSIER // ' + esc(rec.no) : 'ARCHIVE MATERIAL // ' + esc(rec.no)}</span><span>${esc(rec.category || '')}</span></div>
          <div class="folio-artinner">${artMarkup}</div>
          <span class="folio-artbig" aria-hidden="true">${esc(rec.type === 'work' ? rec.title : rec.repoNo)}</span>
          <div class="folio-artbot"><span>${esc(rec.role || 'OPEN SOURCE PROJECT')}</span><span>ORIGINAL VECTOR / 100%</span></div>
        </div>
        <div class="folio-info">
          <span class="f-no">${esc(rec.no)} // ${esc(rec.category || '')} // ${esc(rec.lang || '')}</span>
          <h2 class="f-title" id="folioTitle">${esc(rec.displayTitle)}</h2>
          <p class="f-sub">${esc(rec.title)} — ${esc(rec.lead || '')}</p>
          <p class="f-brief">${esc(rec.desc || '')}</p>
          ${notes}
          <div class="f-tags">${tags}</div>
          <div class="f-links"><a class="btn btn-gold" href="${esc(primary || '#')}" target="_blank" rel="noopener"><span>${esc(primaryLabel)}</span><b>↗</b></a>${secondary ? `<a class="btn btn-line" href="${esc(secondary)}" target="_blank" rel="noopener"><span>查看源码仓库</span><b>↗</b></a>` : ''}</div>
          <p class="f-foot">${isWork ? 'FACTS CHECKED AGAINST GITHUB @PASSLIFE02' : 'PUBLIC REPOSITORY // GITHUB @PASSLIFE02'} · ${esc(D.snapshot || '2026.12.26')} · 界面图形为原创 SVG</p>
        </div>`;
    }
    function close(restore) {
      if (!folioIsOpen) return;
      folioIsOpen = false; folio.classList.remove('is-open'); folio.setAttribute('aria-hidden', 'true');
      if (page) page.inert = false; document.body.classList.remove('folio-open');
      if (restore !== false && lastFocus && lastFocus.isConnected) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }
    function open(rec) {
      if (!rec) return;
      if (isReduce()) { folio.style.transition = 'none'; }
      lastFocus = document.activeElement;
      build(rec);
      folioIsOpen = true;
      document.body.classList.add('folio-open'); if (page) page.inert = true;
      folio.classList.add('is-open'); folio.setAttribute('aria-hidden', 'false');
      folio.getBoundingClientRect();
      const info = $('.folio-info', content); if (info) info.scrollTop = 0;
      const focusClose = () => { if (!folioIsOpen) return; try { closeBtn.focus({ preventScroll: true }); } catch (e) {} };
      focusClose();
      requestAnimationFrame(() => requestAnimationFrame(focusClose));
      setTimeout(focusClose, 90);
    }
    openFolioById = function (id) { const rec = ALL.find((x) => x.id === id); if (rec) open(rec); };
    if (closeBtn) closeBtn.addEventListener('click', () => close(true));
    if (back) back.addEventListener('click', () => close(true));
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(true); });
    document.addEventListener('keydown', (e) => {
      if (!folioIsOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      const focusables = $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', dialog).filter((el) => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none'; });
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.__arkOpenFolio = openFolioById;
  }

  /* ────────────────────────── COPY / SOUND / SPARKS ────────────────────────── */
  async function copyText(text) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) {}
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return !!ok;
    } catch (e) { return false; }
  }
  function initCopy() {
    const btn = $('#copyBtn'); if (!btn) return;
    const label = btn.querySelector('span'); const handle = D.handle || 'passlife02';
    btn.addEventListener('click', async () => {
      const ok = await copyText(handle);
      if (ok) { toast('已复制代号 ' + handle + ' — 去 GitHub 找我'); if (label) { label.textContent = '已复制 ✓'; setTimeout(() => { label.textContent = '复制代号'; }, 1800); } }
      else toast('复制受限 — 请手动记下 ' + handle);
    });
  }
  function initSound() {
    const btn = $('#soundBtn'); if (!btn) return;
    let ctx = null, master = null, on = false;
    function start() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('no audio');
      if (!ctx) {
        ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
        const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
        o1.type = 'sawtooth'; o1.frequency.value = 55; o2.type = 'sine'; o2.frequency.value = 82.41; o3.type = 'triangle'; o3.frequency.value = 110.3;
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 230; f.Q.value = 1.2;
        const g = ctx.createGain(); g.gain.value = .14;
        o1.connect(f); o2.connect(f); o3.connect(f); f.connect(g); g.connect(master);
        const lfo = ctx.createOscillator(); lfo.frequency.value = .11; const lg = ctx.createGain(); lg.gain.value = .055; lfo.connect(lg); lg.connect(g.gain);
        o1.start(); o2.start(); o3.start(); lfo.start();
      }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(.3, ctx.currentTime, .45);
      on = true; btn.setAttribute('aria-pressed', 'true'); toast('环境声场已开启 — 低音烽火');
    }
    function stop() {
      if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, .22); }
      on = false; btn.setAttribute('aria-pressed', 'false'); toast('环境声场已静音');
    }
    btn.addEventListener('click', () => { if (on) stop(); else { try { start(); } catch (e) { on = false; btn.setAttribute('aria-pressed', 'false'); toast('此浏览器未开放音频环境'); } } });
  }
  function initSparks() {
    const canvas = $('#sparkCanvas'); if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    if (isReduce() || !fineMQ.matches) { canvas.style.display = 'none'; return; }
    let w = innerWidth, h = innerHeight, dpr = 1;
    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    resize(); window.addEventListener('resize', resize, { passive: true });
    const sparks = []; let lastX = null, lastY = null, lastSpawn = 0, raf = 0, lastFrame = 0;
    function spawn(x, y, vx, vy) {
      if (sparks.length > 64) sparks.shift();
      const life = .55 + Math.random() * 1.05;
      sparks.push({ x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 12, vx, vy, life, max: life, size: 1.5 + Math.pow(Math.random(), 2.1) * 3.6, col: Math.random() < .24 ? '105,230,255' : (Math.random() < .22 ? '255,91,42' : '255,198,61'), rot: Math.random() * Math.PI });
    }
    function tick(now) {
      const dt = Math.min(2, (now - (lastFrame || now)) / 16.67); lastFrame = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .018 * dt; p.vx *= .985; p.vy *= .985; p.life -= dt / 60;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        const a = Math.min(1, p.life / p.max * 1.5);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.x * .0018); ctx.globalAlpha = a; ctx.fillStyle = `rgb(${p.col})`;
        const L = p.size * 2.6, Wd = p.size * .42;
        ctx.beginPath(); ctx.moveTo(0, -L); ctx.quadraticCurveTo(Wd, -Wd, L, 0); ctx.quadraticCurveTo(Wd, Wd, 0, L); ctx.quadraticCurveTo(-Wd, Wd, -L, 0); ctx.quadraticCurveTo(-Wd, -Wd, 0, -L); ctx.fill();
        ctx.restore();
      }
      if (sparks.length) raf = requestAnimationFrame(tick); else { raf = 0; lastFrame = 0; ctx.clearRect(0, 0, w, h); }
    }
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      const dx = lastX == null ? 0 : e.clientX - lastX, dy = lastY == null ? 0 : e.clientY - lastY;
      const sp = Math.hypot(dx, dy);
      if (now - lastSpawn > 13) {
        if (sp > .5) { const n = Math.min(4, 1 + Math.floor(sp / 26)); for (let i = 0; i < n; i++) spawn(e.clientX, e.clientY, -dx * .034 + (Math.random() - .5) * 1.4, -dy * .034 + (Math.random() - .5) * 1.4 - .25); }
        else if (now - lastSpawn > 150) spawn(e.clientX, e.clientY, (Math.random() - .5) * .7, -.3 - Math.random() * .5);
        lastSpawn = now;
      }
      lastX = e.clientX; lastY = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; for (let i = 0; i < 7; i++) spawn(e.clientX, e.clientY, (Math.random() - .5) * 5, (Math.random() - .5) * 5 - .8); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  }

  /* ────────────────────────── INIT ────────────────────────── */
  /* ── EXTERNAL LINK GATE / DEPLOYMENT VEIL ── */
  function initLinkVeil() {
    const veil = $('#linkVeil'); if (!veil) return;
    const pctEl = $('#lvPct'), barEl = $('#lvBar'), destEl = $('#lvDest'), hostEl = $('#lvHost'), codeEl = $('#lvCode'), logEl = $('#lvLog'), titleEl = $('#lvTitle'), cancelBtn = $('#lvCancel'), folioDialog = $('#folioDialog');
    let current = null, raf = 0, counter = 0;
    const timers = new Set();
    const wait = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    const clearWait = () => { for (const id of timers) clearTimeout(id); timers.clear(); };
    function releaseInert() {
      if (page) page.inert = false;
      if (folioDialog && folioDialog.inert) folioDialog.inert = false;
      document.body.classList.remove('veil-open');
    }
    function close(go) {
      if (!current) return;
      const req = current; current = null; cancelAnimationFrame(raf); clearWait();
      veil.classList.remove('is-open'); veil.classList.add('is-out'); veil.setAttribute('aria-hidden', 'true');
      releaseInert();
      if (go) {
        let opened = null;
        try { opened = window.open(req.url, '_blank'); if (opened) { try { opened.opener = null; } catch (e) {} } } catch (e) {}
        if (!opened) { try { location.href = req.url; } catch (e) {} }
      } else if (req.origin && req.origin.isConnected) {
        try { req.origin.focus({ preventScroll: true }); } catch (e) {}
      }
      wait(() => { veil.classList.remove('is-out'); }, 480);
    }
    function begin(url, origin) {
      if (current) return;
      const u = new URL(url, location.href);
      const host = u.hostname.replace(/^www\./, '');
      const seg = u.pathname.split('/').filter(Boolean).pop() || host.split('.')[0];
      counter += 1;
      const code = host === 'github.com' ? 'GH-' + String(counter).padStart(2, '0') : 'LINK-' + String(counter).padStart(2, '0');
      current = { url: u.href, origin };
      const sameOriginPath = u.origin === location.origin && u.pathname !== '/' && seg;
      destEl.textContent = (host === 'github.com' ? (seg === 'passlife02' ? 'GITHUB / PASS02' : seg) : ((host.endsWith('github.io') || sameOriginPath) ? (seg || 'LIVE DEMO') : host)).toUpperCase().slice(0, 28);
      hostEl.textContent = host; codeEl.textContent = code; titleEl.textContent = 'DEPLOYING LINK';
      pctEl.textContent = '00'; barEl.style.width = '0%'; logEl.textContent = 'HANDSHAKE / OPENING SECURE CHANNEL';
      if (page) page.inert = true;
      if (folioDialog && !folioDialog.hidden) folioDialog.inert = true;
      document.body.classList.add('veil-open');
      veil.classList.remove('is-out'); veil.classList.add('is-open'); veil.setAttribute('aria-hidden', 'false');
      veil.getBoundingClientRect();
      const focusCancel = () => { if (!current) return; try { cancelBtn.focus({ preventScroll: true }); } catch (e) {} };
      focusCancel(); requestAnimationFrame(() => requestAnimationFrame(focusCancel));
      const duration = isReduce() ? 80 : 1080, t0 = performance.now();
      const steps = [[0, 'HANDSHAKE / OPENING SECURE CHANNEL'], [24, 'VERIFYING DESTINATION'], [52, 'ENCRYPTING ROUTE TOKEN'], [79, 'HANDSHAKE VERIFIED'], [100, 'ACCESS GRANTED / DEPLOYING']];
      function tick(now) {
        if (!current) return;
        const t = Math.min(1, (now - t0) / duration), e = 1 - Math.pow(1 - t, 3), p = Math.round(e * 100);
        pctEl.textContent = String(p).padStart(2, '0'); barEl.style.width = p + '%';
        let line = steps[0][1]; for (const s of steps) if (p >= s[0]) line = s[1]; logEl.textContent = line;
        if (t < 1) raf = requestAnimationFrame(tick); else wait(() => close(true), duration < 200 ? 40 : 170);
      }
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a || a.closest('#linkVeil')) return;
      const raw = a.getAttribute('href') || ''; if (!/^https?:\/\//i.test(raw)) return;
      let u; try { u = new URL(raw, location.href); } catch (err) { return; }
      e.preventDefault();
      begin(u.href, a);
    }, true);
    cancelBtn.addEventListener('click', () => close(false));
    document.addEventListener('keydown', (e) => { if (current && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } }, true);
  }

  function safe(name, fn) { try { return fn(); } catch (err) { console.error('[ark] ' + name, err); return null; } }
  safe('linkveil', initLinkVeil);
  safe('boot', initBoot);
  safe('chrome', initChrome);
  safe('channels', initChannels);
  safe('records', initRecords);
  safe('modules', initModules);
  safe('neural', initNeural);
  safe('folio', initFolio);
  safe('copy', initCopy);
    /* v7: sound is handled by requiem.js (licensed JUGGERNAUT score + MAD DOG boot). */
  /* v7: global star-trail sparkles removed — they made the whole page feel twitchy. */
  html.dataset.ark = 'ready';
})();
