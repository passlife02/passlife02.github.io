/* ==========================================================================
   PASSLIFE // 02 — FEUERWERK · ashfront.js
   Boot, veil transitions, hero canvas, tilt, armory, modal, channels, pointer
   ========================================================================== */
(function () {
  'use strict';

  const D = window.SITE_DATA || {};
  const WORKS = D.works || [];
  const MODULES = D.modules || [];
  const ARCHIVE = D.archive || [];
  const CHANNELS = D.channels || [];
  const TOME = WORKS.concat(ARCHIVE.map((w) => ({
    id: w.id, no: w.no, title: w.name, cn: w.cn, tagline: w.line || '',
    category: 'FIELD ARCHIVE', lang: w.lang || '—', repo: w.repo,
    brief: w.line || '',
    bullets: [w.line || '公开仓库记录。', '归档编号 ' + w.no + ' · 主要语言 ' + (w.lang || '—') + '。只记录真实存在的代码与作品。'],
    stack: [w.lang || 'SOURCE', 'GITHUB ARCHIVE'], archive: true
  })));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const params = new URLSearchParams(location.search);
  const body = document.body;
  const ROUTES = {
    top: { code: '00', label: '序章', word: 'PROLOG' },
    dossier: { code: '01', label: '密卷', word: 'PERSONALAKTE' },
    armory: { code: '02', label: '兵装库', word: 'ARSENAL' },
    warroom: { code: '03', label: '作战图', word: 'LAGEKARTE' },
    ledger: { code: '04', label: '卷宗', word: 'ARCHIV' },
    dispatch: { code: '05', label: '联络', word: 'KONTAKT' }
  };

  /* ------------------------------------------------------------------------
     RENDER DYNAMIC CONTENT
     ------------------------------------------------------------------------ */
  function renderStats() {
    const host = $('#heroStats');
    if (!host) return;
    host.innerHTML = (D.stats || []).map((s) => (
      '<div class="stat"><b class="stat-val">' + esc(s.value) + '</b>' +
      '<span class="stat-label">' + esc(s.cn) + '</span>' +
      '<i class="stat-en">' + esc(s.label) + '</i></div>'
    )).join('');
  }

  function renderDossier() {
    const principles = (D.profile && D.profile.principles) || [];
    const pl = $('#principleList');
    if (pl) {
      pl.innerHTML = principles.map((p) => (
        '<li class="principle"><span class="p-num">' + esc(p.no) + '</span>' +
        '<div class="p-body"><h3>' + esc(p.title) + '</h3><p>' + esc(p.line) + '</p></div></li>'
      )).join('');
    }
    const fg = $('#frontlineGrid');
    if (fg) {
      fg.innerHTML = MODULES.map((m) => (
        '<article class="front-card"><div class="fc-top"><span>' + esc(m.no) + '</span>' +
        '<b class="fc-count">' + pad(m.count) + '</b></div>' +
        '<h3>' + esc(m.name) + '</h3><p>' + esc(m.line) + '</p>' +
        '<div class="fc-tags">' + (m.items || []).map((it) => '<span>' + esc(it) + '</span>').join('') + '</div></article>'
      )).join('');
    }
  }

  function renderLedger() {
    const host = $('#ledgerRows');
    if (!host) return;
    host.innerHTML = ARCHIVE.map((a) => (
      '<a class="ledger-row" href="' + esc(a.repo) + '" target="_blank" rel="noopener" aria-label="' + esc(a.name + ' ' + a.cn + ' — 在 GitHub 打开') + '">' +
      '<span class="l-no">' + esc(a.no) + '</span>' +
      '<div class="l-main"><div class="l-title"><strong>' + esc(a.name) + '</strong><span>' + esc(a.cn) + '</span></div>' +
      '<p class="l-desc">' + esc(a.line) + '</p></div>' +
      '<span class="l-lang" data-lang="' + esc(a.lang) + '"><i></i>' + esc(a.lang) + '</span>' +
      '<span class="l-open">OPEN ↗</span></a>'
    )).join('');
  }

  function renderChannels() {
    const host = $('#sealGrid');
    if (!host) return;
    let linked = 0;
    host.innerHTML = CHANNELS.map((c) => {
      const isLinked = c.state === 'linked' && c.url;
      if (isLinked) {
        linked += 1;
        const ext = /^https?:/i.test(c.url);
        return '<a class="seal is-linked' + (c.id === 'site' ? ' seal-web' : '') + '" href="' + esc(c.url) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' aria-label="' + esc(c.label + ' ' + c.handle) + '">' +
          '<span class="seal-code">' + esc(c.code) + '</span>' +
          '<div class="seal-main"><strong>' + esc(c.handle) + '</strong><small>' + esc(c.label) + ' / ' + esc(c.cn) + '</small></div>' +
          '<span class="seal-state">LINKED</span></a>';
      }
      return '<div class="seal is-unlinked' + (c.id === 'site' ? ' seal-web' : '') + '" role="group" aria-label="' + esc(c.cn + ' 待绑定') + '">' +
        '<span class="seal-code">' + esc(c.code) + '</span>' +
        '<div class="seal-main"><strong>待绑定</strong><small>' + esc(c.cn) + ' / ' + esc(c.label) + '</small></div>' +
        '<span class="seal-state">UNLINKED</span><span class="seal-stamp">待绑定</span></div>';
    }).join('');
    const count = $('#channelCount');
    const total = $('#channelTotal');
    if (count) count.textContent = pad(linked);
    if (total) total.textContent = pad(CHANNELS.length);
  }

  /* ------------------------------------------------------------------------
     REVEAL OBSERVER
     ------------------------------------------------------------------------ */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion()) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------------
     TILT (pointer-reactive 3D cards)
     ------------------------------------------------------------------------ */
  function attachTilt(el, opts) {
    if (!el) return;
    const o = Object.assign({ maxX: 6, maxY: 8, base: '', sheen: false }, opts || {});
    const reset = () => {
      el.style.transform = o.base ? 'perspective(1100px) ' + o.base : '';
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '30%');
    };
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || reduceMotion()) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      const ry = (px - 0.5) * 2 * o.maxY;
      const rx = (0.5 - py) * 2 * o.maxX;
      el.style.animation = 'none';
      el.style.transform = 'perspective(1100px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)' + (o.base ? ' ' + o.base : '');
      if (o.sheen) {
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }
    });
    el.addEventListener('pointerleave', reset);
  }

  function initTilt() {
    attachTilt($('#heroPoster'), { maxX: 2.4, maxY: 3.2, base: 'rotate(-0.9deg)' });
    attachTilt($('#heroFloat'), { maxX: 5, maxY: 7 });
    const id = $('#dossierCard');
    attachTilt(id, { maxX: 7, maxY: 9, sheen: true });
    id && id.addEventListener('blur', () => {
      id.style.transform = '';
    });
    attachTilt($('#armoryPoster'), { maxX: 7, maxY: 10, sheen: true });
  }

  /* ------------------------------------------------------------------------
     HERO EMBERS + PARALLAX
     ------------------------------------------------------------------------ */
  function initEmbers() {
    const canvas = $('#emberCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let W = 0, H = 0, dpr = 1, parts = [], raf = 0, active = true, last = 0;
    const hero = $('#top');
    function resize() {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length) seed();
    }
    function makePart(randomY) {
      return {
        x: W * (0.42 + Math.random() * 0.58),
        y: randomY ? Math.random() * H : H * (0.78 + Math.random() * 0.18),
        vx: -(8 + Math.random() * 24),
        vy: -(12 + Math.random() * 36),
        r: 0.7 + Math.pow(Math.random(), 2.4) * 2.8,
        life: Math.random() * 4.5,
        max: 4.5 + Math.random() * 5.5,
        phase: Math.random() * Math.PI * 2,
        tw: 3 + Math.random() * 7,
        warm: Math.random()
      };
    }
    function seed() {
      const n = reduceMotion() ? 22 : (W < 760 ? 34 : 86);
      parts = Array.from({ length: n }, () => makePart(true));
    }
    function draw(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!reduceMotion()) {
          p.life += dt;
          p.phase += dt * 1.1;
          p.x += (p.vx + Math.sin(p.phase) * 12) * dt;
          p.y += p.vy * dt;
          p.vy -= 2.2 * dt;
          if (p.life > p.max || p.y < -20 || p.x < W * 0.25) {
            parts[i] = makePart(false);
            continue;
          }
        }
        const k = reduceMotion() ? 0.5 : Math.sin((p.life / p.max) * Math.PI);
        const tw = 0.55 + Math.sin(p.phase * p.tw) * 0.35;
        const a = Math.max(0, k * tw * (0.35 + p.r * 0.18));
        const col = p.warm > 0.62 ? '255,226,163' : (p.warm > 0.24 ? '255,124,53' : '222,53,35');
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
        g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.95).toFixed(3) + ')');
        g.addColorStop(0.32, 'rgba(' + col + ',' + (a * 0.3).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2); ctx.fill();
      }
      if (active && !reduceMotion() && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function play() {
      if (raf || reduceMotion()) return;
      last = performance.now(); raf = requestAnimationFrame(draw);
    }
    resize();
    if (reduceMotion()) { draw(performance.now()); return; }
    window.addEventListener('resize', () => { resize(); }, { passive: true });
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver((es) => {
        active = es.some((e) => e.isIntersecting);
        if (active) play();
      }, { threshold: 0.02 }).observe(hero);
    } else { active = true; play(); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && active) play(); });
    // gentle hero parallax: poster and side card shift with pointer
    const hx = (clientX) => (clientX / window.innerWidth - 0.5);
    if (hero && !reduceMotion() && finePointer()) {
      const citadel = $('#heroCitadel'), ghost = $('.hero-ghost');
      hero.addEventListener('pointermove', (e) => {
        const x = hx(e.clientX), y = (e.clientY / window.innerHeight - 0.5);
        if (citadel) citadel.style.transform = 'translate3d(' + (x * -14).toFixed(1) + 'px,' + (y * -7).toFixed(1) + 'px,0)';
        if (ghost) ghost.style.transform = 'translate3d(' + (x * 22).toFixed(1) + 'px,' + (y * 12).toFixed(1) + 'px,0)';
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     CUSTOM CURSOR + STARDUST (adapted from the local "粒子光标拖尾" design)
     ------------------------------------------------------------------------ */
  function initCursor() {
    const cursor = $('#cursor');
    const canvas = $('#sparkCanvas');
    if (!cursor || !canvas || !finePointer() || reduceMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let cw = 0, ch = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      cw = window.innerWidth; ch = window.innerHeight;
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const state = { x: -100, y: -100, tx: -100, ty: -100, ringX: -100, ringY: -100, lastSpawn: 0, down: false };
    const parts = [];
    const colors = ['214,173,92', '255,220,150', '192,40,31', '239,232,216'];
    function spawn(x, y, count) {
      for (let i = 0; i < count; i++) {
        if (parts.length > 95) break;
        const ang = Math.random() * Math.PI * 2;
        const speed = 12 + Math.random() * 44;
        parts.push({
          x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * speed + 10, vy: Math.sin(ang) * speed - 10,
          g: 22 + Math.random() * 28,
          life: 0.45 + Math.random() * 0.85, max: 1.3,
          rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 4,
          col: colors[Math.floor(Math.random() * colors.length)]
        });
        const p = parts[parts.length - 1];
        p.r = 1.4 + Math.pow(Math.random(), 1.8) * 3.6;
        p.max = p.life;
      }
    }
    let sraf = 0, slast = 0;
    function drawSparks(now) {
      sraf = 0;
      const dt = Math.min(0.05, (now - slast) / 1000 || 0.016); slast = now;
      ctx.clearRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const pr = p.life / p.max;
        const alpha = Math.min(1, pr * 1.6) * (0.45 + Math.random() * 0.35);
        const r = p.r * (0.7 + pr * 0.55);
        const L = r * 2.7, Wd = r * 0.42;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = 'rgba(' + p.col + ',' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(0, -L); ctx.quadraticCurveTo(Wd * 0.5, -Wd, L, 0);
        ctx.quadraticCurveTo(Wd * 0.5, Wd, 0, L);
        ctx.quadraticCurveTo(-Wd * 0.5, Wd, -L, 0);
        ctx.quadraticCurveTo(-Wd * 0.5, -Wd, 0, -L);
        ctx.fill();
        ctx.restore();
        if (r > 2.6) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
          g.addColorStop(0, 'rgba(' + p.col + ',' + (alpha * 0.2).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(' + p.col + ',0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (parts.length) { sraf = requestAnimationFrame(drawSparks); }
      else { ctx.clearRect(0, 0, cw, ch); }
    }
    function tick() {
      state.ringX += (state.x - state.ringX) * 0.2;
      state.ringY += (state.y - state.ringY) * 0.2;
      cursor.style.transform = 'translate3d(' + state.ringX.toFixed(1) + 'px,' + state.ringY.toFixed(1) + 'px,0)';
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      state.x = e.clientX; state.y = e.clientY;
      cursor.classList.add('is-on');
      const now = performance.now();
      if (now - state.lastSpawn > 22) {
        state.lastSpawn = now;
        spawn(e.clientX, e.clientY, 2);
        if (!sraf) { slast = performance.now(); sraf = requestAnimationFrame(drawSparks); }
      }
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest('a, button, [role="tab"], .wnode, .ledger-row, .id-card, .battle-poster, .hero-float');
      cursor.classList.toggle('is-link', !!hit);
      canvas.classList.toggle('is-link', !!hit);
    });
    document.addEventListener('pointerdown', () => { state.down = true; cursor.classList.add('is-down'); spawn(state.x, state.y, 6); if (!sraf) { slast = performance.now(); sraf = requestAnimationFrame(drawSparks); } });
    document.addEventListener('pointerup', () => { state.down = false; cursor.classList.remove('is-down'); });
    document.addEventListener('pointerleave', () => { cursor.classList.remove('is-on'); });
    window.addEventListener('blur', () => { cursor.classList.remove('is-on'); });
  }

  /* ------------------------------------------------------------------------
     CLOCK / HEADER / SCROLL RAIL / ACTIVE NAV
     ------------------------------------------------------------------------ */
  function initClock() {
    const el = $('#clock');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    function tick() { el.innerHTML = fmt.format(new Date()) + ' <i>UTC+8</i>'; }
    tick(); setInterval(tick, 1000);
  }

  function initScrollUI() {
    const header = $('#afHeader');
    const bar = $('#scrollBar');
    const railFill = $('#railFill');
    const railIndex = $('#railIndex');
    const sections = $$('[data-section]');
    const navLinks = $$('.primary-nav a[data-nav]');
    const menuLinks = $$('#afMenu a[data-nav]');
    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));
      if (header) header.classList.toggle('is-scrolled', y > 22);
      if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
      if (railFill) railFill.style.height = (18 + p * 82).toFixed(1) + '%';
      let current = sections[0] ? sections[0].dataset.section : 'top';
      const mark = y + window.innerHeight * 0.36;
      for (const sec of sections) {
        if (sec.offsetTop <= mark) current = sec.dataset.section;
      }
      if (y + window.innerHeight >= document.documentElement.scrollHeight - 4) {
        current = sections.length ? sections[sections.length - 1].dataset.section : current;
      }
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === current));
      menuLinks.forEach((a) => {
        const on = a.dataset.nav === current;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      const r = ROUTES[current] || ROUTES.top;
      if (railIndex) railIndex.textContent = r.code + ' / 06';
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return update;
  }

  /* ------------------------------------------------------------------------
     MOBILE MENU
     ------------------------------------------------------------------------ */
  let menuOpen = false;
  function setMenu(open) {
    const btn = $('#menuBtn'), menu = $('#afMenu');
    if (!btn || !menu) return;
    if (open === menuOpen) return;
    menuOpen = open;
    btn.setAttribute('aria-expanded', String(open));
    const word = $('.menu-word', btn);
    if (word) word.textContent = open ? 'CLOSE' : 'MENU';
    if (open) {
      menu.hidden = false;
      body.classList.add('menu-open');
      const first = menu.querySelector('a'); if (first) setTimeout(() => first.focus({ preventScroll: true }), 80);
    } else {
      menu.hidden = true;
      body.classList.remove('menu-open');
    }
  }

  /* ------------------------------------------------------------------------
     VEIL TRANSITIONS (internal route + external departure)
     ------------------------------------------------------------------------ */
  const Veil = {
    busy: false,
    el: null,
    show(title, code, dest, sub) {
      if (!this.el) this.el = $('#veil');
      if (!this.el) return false;
      $('#veilTitle').textContent = title || 'WECHSEL';
      $('#veilCode').textContent = code || 'TRANSFER // 00';
      $('#veilDest').textContent = dest || '目标坐标';
      $('#veilSub').textContent = sub || '正在穿过档案长廊……';
      this.el.classList.remove('is-out');
      // restart the clip transition
      void this.el.offsetWidth;
      this.el.classList.add('is-active');
      this.el.setAttribute('aria-hidden', 'false');
      return true;
    },
    out(delay) {
      const el = this.el || $('#veil');
      if (!el) return;
      const finish = () => { el.classList.add('is-out'); setTimeout(() => { el.classList.remove('is-active', 'is-out'); el.setAttribute('aria-hidden', 'true'); this.busy = false; }, 600); };
      if (delay) setTimeout(finish, delay); else finish();
    }
  };

  function initRouting(scrollUpdate) {
    const veilEl = $('#veil');
    Veil.el = veilEl;
    function goInternal(id) {
      const target = document.getElementById(id);
      if (!target) return;
      const r = ROUTES[id] || { code: '00', label: '序章', word: 'PROLOG' };
      Veil.busy = true;
      Veil.show(r.word, 'TRANSFER // ' + r.code, '目标坐标 / ' + r.label, '正在前往「' + r.label + '」…');
      const hold = reduceMotion() ? 30 : 560;
      setTimeout(() => {
        try { history.pushState(null, '', '#' + id); } catch (e) { location.hash = id; }
        const top = id === 'top' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 62);
        window.scrollTo({ top, behavior: 'auto' });
        if (typeof scrollUpdate === 'function') scrollUpdate();
        setTimeout(() => Veil.out(), reduceMotion() ? 30 : 260);
      }, hold);
    }
    function leaveExternal(url, link) {
      Veil.busy = true;
      let title = 'AUSGANG', code = 'EXTERN // 88', dest = '外部档案', sub = '正在打开外部链接……';
      try {
        const u = new URL(url, location.href);
        dest = u.hostname.replace(/^www\./, '');
        if (u.hostname.includes('github.com')) { title = 'GITHUB'; code = 'EXTERN // GH'; sub = '正在连接 GitHub 源码仓库……'; }
        else if (u.hostname.includes('passlife02.github.io')) { title = 'LIVE DEMO'; code = 'EXTERN // LIVE'; sub = '正在装填实机演示……'; }
      } catch (e) {}
      Veil.show(title, code, dest, sub);
      setTimeout(() => {
        if (link && link.closest('#tome')) closeTome(true);
        if (link && link.target === '_blank') {
          const opened = window.open(url, '_blank', 'noopener');
          if (!opened) window.location.href = url;
        } else {
          window.location.href = url;
        }
        setTimeout(() => Veil.out(), reduceMotion() ? 60 : 520);
      }, reduceMotion() ? 40 : 640);
    }
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a) return;
      if (a.classList.contains('skip-link') || a.hasAttribute('data-tome-close')) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        if (href.length < 2) return;
        e.preventDefault();
        if (menuOpen) setMenu(false);
        if (Veil.busy) return;
        goInternal(href.slice(1));
        return;
      }
      if (/^https?:\/\//i.test(href)) {
        // let default handling for download links etc, otherwise intercept for visible departure sequence
        e.preventDefault();
        if (Veil.busy) return;
        leaveExternal(href, a);
      }
    });
  }

  /* ------------------------------------------------------------------------
     ARMORY
     ------------------------------------------------------------------------ */
  const Armory = { index: 0 };
  function renderArmoryShell() {
    const roster = $('#armoryRoster'), dots = $('#armoryDots');
    if (!roster) return;
    roster.innerHTML = WORKS.map((w, i) => (
      '<button class="roster-item' + (i === 0 ? ' is-active' : '') + '" type="button" role="tab" id="work-tab-' + i + '" aria-selected="' + (i === 0) + '" aria-controls="armoryDisplay" data-index="' + i + '">' +
      '<span class="r-num">' + esc(w.no) + '</span><span class="r-name">' + esc(w.title) + '</span><i class="r-dot"></i></button>'
    )).join('');
    if (dots) dots.innerHTML = WORKS.map((_, i) => '<i' + (i === 0 ? ' class="is-active"' : '') + '></i>').join('');
  }
  function selectWork(index, opts) {
    opts = opts || {};
    if (!WORKS.length) return;
    const n = WORKS.length;
    Armory.index = ((index % n) + n) % n;
    const w = WORKS[Armory.index];
    $$('.roster-item').forEach((b) => {
      const on = Number(b.dataset.index) === Armory.index;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $$('#armoryDots i').forEach((d, i) => d.classList.toggle('is-active', i === Armory.index));
    const set = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
    set('#apCat', w.category);
    set('#apLang', w.lang);
    set('#apNo', w.no);
    set('#apTitle', w.title);
    set('#apCode', 'FEUERWERK / ' + pad(Armory.index + 1) + '—' + pad(n));
    set('#apGhost', pad(Armory.index + 1));
    const badge = $('#apBadge');
    if (badge) { badge.textContent = w.live ? '● LIVE' : '● SOURCE'; badge.style.borderColor = w.live ? 'var(--gold)' : 'rgba(239,232,216,.4)'; badge.style.color = w.live ? 'var(--gold-hi)' : 'rgba(239,232,216,.7)'; }
    const art = $('#armoryArt');
    if (art && typeof window.makeArt === 'function') art.innerHTML = window.makeArt(w.art);
    set('#aiCount', pad(Armory.index + 1) + ' / ' + pad(n));
    set('#aiCn', w.cn);
    set('#aiTagline', w.tagline);
    set('#aiBrief', w.brief);
    const tags = $('#aiTags');
    if (tags) tags.innerHTML = (w.stack || []).slice(0, 5).map((t) => '<span class="tag">' + esc(t) + '</span>').join('');
    const repo = $('#armoryRepo'); if (repo) repo.href = w.repo;
    const live = $('#armoryLive');
    if (live) {
      if (w.live) { live.hidden = false; live.href = w.live; } else { live.hidden = true; live.removeAttribute('href'); }
    }
    if (!opts.silent) {
      const poster = $('#armoryPoster');
      if (poster && !reduceMotion() && poster.animate) {
        poster.animate([
          { opacity: 0.35, transform: 'perspective(1100px) translateY(16px) rotateY(-5deg)' },
          { opacity: 1, transform: 'perspective(1100px) translateY(0) rotateY(0deg)' }
        ], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
      const info = $('#armoryInfo');
      if (info && !reduceMotion() && info.animate) {
        info.animate([{ opacity: 0.2, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    }
    const display = $('#armoryPoster'); if (display) { display.style.setProperty('--mx', '50%'); display.style.setProperty('--my', '30%'); }
  }
  function initArmory() {
    if (!WORKS.length) return;
    renderArmoryShell();
    selectWork(0, { silent: true });
    const roster = $('#armoryRoster');
    roster && roster.addEventListener('click', (e) => {
      const b = e.target.closest('.roster-item'); if (b) selectWork(Number(b.dataset.index));
    });
    $('#armoryPrev') && $('#armoryPrev').addEventListener('click', () => selectWork(Armory.index - 1));
    $('#armoryNext') && $('#armoryNext').addEventListener('click', () => selectWork(Armory.index + 1));
    $('#armoryOpen') && $('#armoryOpen').addEventListener('click', (e) => openTome(Armory.index, e.currentTarget));
    document.addEventListener('keydown', (e) => {
      if (body.classList.contains('modal-open') || menuOpen) return;
      const a = document.activeElement;
      if (!a || !a.closest || !a.closest('#armory')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (e.target.closest('a')) return;
        e.preventDefault(); selectWork(Armory.index + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });
  }

  /* ------------------------------------------------------------------------
     DOSSIER TOME (modal)
     ------------------------------------------------------------------------ */
  let tomeIndex = -1, tomeOpener = null, modalInert = [];
  function openTome(index, opener) {
    const tome = $('#tome'), shell = $('#tomeShell');
    if (!tome || !shell || !TOME[index]) return;
    const w = TOME[index];
    tomeIndex = index;
    tomeOpener = opener || document.activeElement;
    const set = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
    set('#tomeNo', w.no);
    set('#tomeArtNo', w.archive ? w.no : pad(index + 1));
    set('#tomeArtTitle', w.title.toUpperCase());
    set('#tomeKicker', (w.category || 'FIELD ARCHIVE') + ' // ' + (w.lang || 'SOURCE') + ' // ' + w.no);
    set('#tomeTitle', w.cn);
    set('#tomeCn', w.title + ' — ' + w.tagline);
    set('#tomeTag', w.tagline);
    set('#tomeBrief', w.brief);
    const notes = $('#tomeNotes'); if (notes) notes.innerHTML = (w.bullets || []).map((b) => '<li>' + esc(b) + '</li>').join('');
    const stack = $('#tomeStack'); if (stack) stack.innerHTML = (w.stack || []).map((s) => '<span>' + esc(s) + '</span>').join('');
    const art = $('#tomeArt'); if (art && typeof window.makeArt === 'function') art.innerHTML = window.makeArt(w.art || 'archive');
    const actions = $('#tomeActions');
    if (actions) {
      let h = '';
      if (w.live) h += '<a class="btn btn-gold" href="' + esc(w.live) + '" target="_blank" rel="noopener"><span>在线实机体验</span><i>↗</i></a>';
      h += '<a class="btn btn-ink" href="' + esc(w.repo) + '" target="_blank" rel="noopener"><span>查看源码仓库</span><i>↗</i></a>';
      actions.innerHTML = h;
    }
    shell.scrollTop = 0;
    tome.hidden = false;
    body.classList.add('modal-open');
    modalInert = [$('#main'), $('header.af-header'), $('footer.site-footer')].filter(Boolean);
    modalInert.forEach((el) => { el.inert = true; });
    if (!reduceMotion() && shell.animate) {
      shell.animate([
        { opacity: 0, transform: 'translateY(26px) scale(.975) rotate(-.6deg)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
      const bd = $('.tome-backdrop', tome);
      if (bd && bd.animate) bd.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease' });
    }
    setTimeout(() => shell.focus({ preventScroll: true }), 30);
  }
  function closeTome(immediate) {
    const tome = $('#tome'), shell = $('#tomeShell');
    if (!tome || tome.hidden) return;
    const finish = () => {
      tome.hidden = true;
      body.classList.remove('modal-open');
      modalInert.forEach((el) => { el.inert = false; });
      modalInert = [];
      const op = tomeOpener; tomeOpener = null; tomeIndex = -1;
      if (op && op.isConnected && op.focus) op.focus({ preventScroll: true });
    };
    if (immediate || reduceMotion() || !shell || !shell.animate) { finish(); return; }
    const anim = shell.animate([
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(16px) scale(.982)' }
    ], { duration: 230, easing: 'cubic-bezier(.4,0,.7,.3)' });
    anim.onfinish = finish;
    anim.oncancel = finish;
  }
  function initTome() {
    const tome = $('#tome'), shell = $('#tomeShell');
    if (!tome || !shell) return;
    $('#tomeClose') && $('#tomeClose').addEventListener('click', () => closeTome());
    $$('[data-tome-close]', tome).forEach((el) => el.addEventListener('click', () => closeTome()));
    document.addEventListener('keydown', (e) => {
      if (tome.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeTome(); return; }
      if (e.key !== 'Tab') return;
      const items = $$('a[href], button:not([disabled])', shell).filter((el) => !el.hidden && el.offsetParent !== null);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === shell)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  window.AF_openWork = function (id, opener) {
    const idx = WORKS.findIndex((w) => w.id === id);
    if (idx >= 0) {
      selectWork(idx, { silent: true });
      openTome(idx, opener || document.activeElement);
      return;
    }
    const allIdx = TOME.findIndex((w) => w.id === id);
    if (allIdx >= 0) openTome(allIdx, opener || document.activeElement);
  };
  window.AF_selectWork = function (id) {
    const idx = WORKS.findIndex((w) => w.id === id);
    if (idx >= 0) selectWork(idx, { silent: true });
  };

  /* ------------------------------------------------------------------------
     COPY / TOAST / SOUND
     ------------------------------------------------------------------------ */
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#afToast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-show'), 2300);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea'); ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;left:-9999px'; document.body.appendChild(ta);
      ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e) { return false; }
  }
  function initCopy() {
    const btn = $('#copyHandle'); if (!btn) return;
    btn.addEventListener('click', async () => {
      const ok = await copyText(D.handle || 'passlife02');
      const label = btn.querySelector('span');
      if (ok) { toast('已复制代号 ' + (D.handle || 'passlife02') + ' — 去 GitHub 找我'); if (label) { label.textContent = '已复制 ✓'; setTimeout(() => { label.textContent = '复制代号'; }, 1800); } }
      else toast('复制失败，请手动记下 ' + (D.handle || 'passlife02'));
    });
  }

  function initSound() {
    const btn = $('#soundBtn'); if (!btn) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { btn.hidden = true; return; }
    let ctx = null, master = null, nodes = [], on = false;
    function start() {
      ctx = ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 240; filter.Q.value = 0.6; filter.connect(master);
      const freqs = [55, 82.41, 110, 164.81];
      nodes = freqs.map((f, i) => {
        const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = i === 0 ? 0.44 : (i === 3 ? 0.05 : 0.18);
        o.connect(g); g.connect(filter); o.start();
        return { o, g };
      });
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
      const lg = ctx.createGain(); lg.gain.value = 90; lfo.connect(lg); lg.connect(filter.frequency); lfo.start(); nodes.push({ o: lfo, g: lg });
      const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.22;
      const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 420; nf.Q.value = 0.7;
      const ng = ctx.createGain(); ng.gain.value = 0.09; ns.connect(nf); nf.connect(ng); ng.connect(master); ns.start(); nodes.push({ o: ns, g: ng });
      master.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 1.2);
    }
    function stop() {
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      try { master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + 0.45); } catch (e) {}
      const old = nodes; nodes = [];
      setTimeout(() => { old.forEach((n) => { try { n.o.stop(); } catch (e) {} }); }, 520);
    }
    btn.addEventListener('click', () => {
      on = !on;
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? '关闭环境声场' : '开启环境声场');
      if (on) { try { start(); toast('环境声场已开启 — 低音烽火'); } catch (e) { on = false; btn.setAttribute('aria-pressed', 'false'); } }
      else { stop(); toast('环境声场已静音'); }
    });
  }

  /* ------------------------------------------------------------------------
     BOOT SEQUENCE
     ------------------------------------------------------------------------ */
  function initBoot(afterFinish) {
    const boot = $('#boot');
    let finished = false, timers = [];
    function finish(force) {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout); timers = [];
      const complete = () => {
        boot.classList.add('is-done');
        boot.setAttribute('aria-hidden', 'true');
        body.classList.remove('is-booting');
        body.classList.add('is-ready');
        try { sessionStorage.setItem('af_booted', '1'); } catch (e) {}
        if (typeof afterFinish === 'function') afterFinish();
      };
      if (force || reduceMotion()) {
        boot.classList.add('is-open');
        setTimeout(complete, reduceMotion() ? 30 : 520);
      } else {
        boot.classList.add('is-open');
        timers.push(setTimeout(complete, 1000));
      }
    }
    if (!boot) { body.classList.remove('is-booting'); body.classList.add('is-ready'); if (afterFinish) afterFinish(); return; }
    let seen = false; try { seen = sessionStorage.getItem('af_booted') === '1'; } catch (e) {}
    const forceBoot = params.get('boot') === '1';
    const skip = params.get('skipboot') === '1' || (!forceBoot && seen) || reduceMotion();
    if (skip) {
      boot.classList.add('is-done', 'is-open');
      boot.setAttribute('aria-hidden', 'true');
      body.classList.remove('is-booting'); body.classList.add('is-ready');
      if (afterFinish) afterFinish();
      return;
    }
    const total = 2400;
    const startTime = performance.now();
    const pct = $('#bootPercent'), bar = $('#bootBar'), status = $('#bootStatus');
    const steps = [[0, '校验密封蜡印'], [28, '比对档案编号 02'], [56, '解封兵装索引'], [82, '点燃 FEUERWERK'], [99, '启封完成']];
    function step() {
      if (finished) return;
      const t = Math.min(1, (performance.now() - startTime) / total);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const v = Math.min(100, Math.round(eased * 100));
      if (pct) pct.textContent = pad(v);
      if (bar) bar.style.width = v + '%';
      const prog = boot.querySelector('.boot-bar'); if (prog) prog.setAttribute('aria-valuenow', String(v));
      if (status) { let s = steps[0][1]; for (const st of steps) if (v >= st[0]) s = st[1]; status.textContent = s; }
      if (t < 1) timers.push(setTimeout(step, 32)); else timers.push(setTimeout(() => finish(), 180));
    }
    step();
    $('#bootSkip') && $('#bootSkip').addEventListener('click', () => finish(true));
    document.addEventListener('keydown', (e) => { if (!finished && e.key === 'Escape') finish(true); });
  }

  /* ------------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------------ */
  function init() {
    renderStats();
    renderDossier();
    renderLedger();
    renderChannels();
    initReveal();
    initClock();
    initTome();
    initArmory();
    initTilt();
    initEmbers();
    initCursor();
    initCopy();
    initSound();
    const scrollUpdate = initScrollUI();

    const menuBtn = $('#menuBtn');
    menuBtn && menuBtn.addEventListener('click', () => setMenu(!menuOpen));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn && menuBtn.focus(); }
    });
    window.addEventListener('resize', () => { if (menuOpen && window.innerWidth > 1080) setMenu(false); }, { passive: true });

    initRouting(scrollUpdate);

    // Update the footer year only if it is in the future/past drift; keep snapshot date visible.
    initBoot(() => {
      scrollUpdate();
      // support direct deep links on first load
      if (location.hash && location.hash.length > 1) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) {
          const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 62);
          window.scrollTo({ top, behavior: 'auto' });
          scrollUpdate();
        }
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
