/* ═══════════════════════════════════════════════════════════════════════════
   FEUERWERK / JUGGERNAUT — licensed score, embers and floating score dock.
   Loads after ark.js. No dependencies, no network calls.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const html = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ────────────────────────── EMBERS / 上升的余烬 ────────────────────────── */
  function initEmbers() {
    const hero = $('.hero'); if (!hero || hero.querySelector('.hero-embers')) return;
    if (reduce) return;
    const box = document.createElement('div'); box.className = 'hero-embers'; box.setAttribute('aria-hidden', 'true');
    let seed = 20261226;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const count = window.innerWidth < 861 ? 10 : 22;
    for (let i = 0; i < count; i++) {
      const e = document.createElement('i');
      const size = 1.4 + rnd() * 2.8, dur = 7 + rnd() * 9.5, delay = -rnd() * dur;
      if (rnd() > .78) e.className = 'streak';
      if (rnd() > .72) e.classList.add('cyan');
      e.style.left = (rnd() < .62 ? 44 + rnd() * 55 : rnd() * 42) + '%';
      e.style.width = (e.classList.contains('streak') ? 1.5 : size).toFixed(2) + 'px';
      e.style.height = (e.classList.contains('streak') ? 10 + rnd() * 13 : size).toFixed(2) + 'px';
      e.style.animationDuration = dur.toFixed(2) + 's';
      e.style.animationDelay = delay.toFixed(2) + 's';
      e.style.setProperty('--drift', ((rnd() - .5) * 130).toFixed(0) + 'px');
      e.style.setProperty('--rise', (320 + rnd() * 390).toFixed(0) + 'px');
      if (e.classList.contains('streak')) e.style.opacity = (0.45 + rnd() * .3).toFixed(2);
      box.appendChild(e);
    }
    hero.insertBefore(box, hero.firstElementChild && hero.firstElementChild.nextElementSibling || hero.firstChild);
  }

  /* ────────────────────────── DEPTH / 指针视差与 3D 倾角 ────────────────────────── */
  function initTilt() {
    const stage = $('#heroStage'); if (!stage) return;
    let raf = 0, tx = 0, ty = 0;
    function apply() {
      raf = 0;
      stage.style.setProperty('--tx', tx.toFixed(3));
      stage.style.setProperty('--ty', ty.toFixed(3));
    }
    if (reduce || !(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches)) return;
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }

  /* ────────────────────────── BGM / 'Juggernaut' by Scott Buckley (CC-BY 4.0) ────────────────────────── */
  function initBgm() {
    const audio = $('#requiemAudio'), dock = $('#bgmDock'), meta = $('#bgmMeta'), soundBtn = $('#soundBtn'), toastEl = $('#toast');
    if (!audio) return;
    const KEY = 'feuerwerk-bgm';
    const TARGET = 0.56;
    const TRACK = 'JUGGERNAUT // SCOTT BUCKLEY';
    const RIGHTS = 'CC-BY 4.0';
    const LENGTH = '03:42';
    let wantOn = false;            // the listener has asked for music (or it is playing)
    let dismissed = false;         // explicitly switched off; don't auto-arm again this session
    let fadeTimer = 0, toastTimer = 0;
    try { dismissed = localStorage.getItem(KEY) === 'off'; } catch (e) {}

    function remember(state) { try { localStorage.setItem(KEY, state); } catch (e) {} }
    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg; toastEl.classList.add('is-show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2400);
    }
    function fmt(sec) {
      sec = Math.max(0, Math.floor(sec || 0));
      return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    }
    function isPlaying() { return !audio.paused && !audio.ended && audio.readyState > 1; }
    function syncUI() {
      const on = wantOn && isPlaying();
      if (dock) { dock.classList.toggle('is-playing', on); dock.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        soundBtn.setAttribute('aria-label', on ? '暂停背景音乐 Juggernaut — Scott Buckley' : '播放背景音乐 Juggernaut — Scott Buckley');
        const lab = $('.sound-label', soundBtn); if (lab) lab.textContent = on ? '配乐 ON' : '配乐';
        const eq = $('.eq', soundBtn); if (eq) eq.style.display = '';
      }
      if (meta) {
        if (on) meta.textContent = TRACK + ' · ' + fmt(audio.currentTime) + ' / ' + LENGTH + ' · ' + RIGHTS;
        else if (wantOn) meta.textContent = 'WAR DRUMS · ' + LENGTH + ' · ' + RIGHTS + ' · WAITING FOR SIGNAL';
        else meta.textContent = 'WAR DRUMS · ' + LENGTH + ' · ' + RIGHTS + ' · CLICK TO ' + (dismissed ? 'PLAY' : 'PLAY');
      }
      html.dataset.bgm = on ? 'playing' : (wantOn ? 'armed' : 'idle');
    }
    function fadeTo(target, ms) {
      clearInterval(fadeTimer);
      const start = audio.volume, t0 = performance.now(), dur = Math.max(30, ms || 650), delta = target - start;
      if (Math.abs(delta) < .005) { audio.volume = target; return; }
      fadeTimer = setInterval(() => {
        const p = Math.min(1, (performance.now() - t0) / dur);
        audio.volume = Math.max(0, Math.min(1, start + delta * p));
        if (p >= 1) clearInterval(fadeTimer);
      }, 40);
    }
    async function arm() {
      if (wantOn && isPlaying()) return true;
      wantOn = true; dismissed = false; syncUI();
      clearInterval(fadeTimer);
      try {
        if (audio.readyState < 2) audio.load();
        audio.volume = 0.001;
        const result = audio.play();
        if (result && typeof result.then === 'function') await result;
        fadeTo(TARGET, 1100); remember('on');
        syncUI();
        if (navigator.userActivation && navigator.userActivation.isActive) toast('配乐已接入 — JUGGERNAUT · SCOTT BUCKLEY');
        return true;
      } catch (err) {
        wantOn = false; syncUI();
        return false;
      }
    }
    function disarm() {
      wantOn = false; dismissed = true; remember('off'); syncUI();
      const v0 = audio.volume;
      clearInterval(fadeTimer);
      const t0 = performance.now(), dur = reduce ? 80 : 560;
      fadeTimer = setInterval(() => {
        const p = Math.min(1, (performance.now() - t0) / dur);
        audio.volume = Math.max(0, v0 * (1 - p));
        if (p >= 1) { clearInterval(fadeTimer); if (!wantOn) { try { audio.pause(); } catch (e) {} } audio.volume = TARGET; syncUI(); }
      }, 40);
      toast('已静音 — 配乐暂停');
    }
    function toggle() { return wantOn ? disarm() : arm(); }

    audio.volume = TARGET;
    audio.addEventListener('play', () => { if (wantOn) syncUI(); });
    audio.addEventListener('playing', syncUI);
    audio.addEventListener('pause', syncUI);
    audio.addEventListener('timeupdate', () => { if (wantOn && isPlaying() && meta) meta.textContent = TRACK + ' · ' + fmt(audio.currentTime) + ' / ' + LENGTH + ' · ' + RIGHTS; });
    if (dock) dock.addEventListener('click', (e) => { e.preventDefault(); toggle(); });
    if (soundBtn) soundBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); toggle(); }, true);

    /* Arm on a real user gesture after the boot gate. The boot "skip" click counts too.
       Clicking either music control is excluded here because its own handler decides. */
    function gesture(e) {
      if (dismissed) return;
      const t = e.target && e.target.closest ? e.target.closest('#soundBtn,#bgmDock') : null;
      if (t) return;
      if (!wantOn) arm();
    }
    document.addEventListener('pointerdown', gesture, { capture: true, passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (dismissed) return;
      const t = e.target && e.target.closest ? e.target.closest('#soundBtn,#bgmDock') : null;
      if (t) return;
      if (!wantOn && ['Enter', ' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'Tab'].includes(e.key)) arm();
    }, { capture: true, passive: true });

    /* If the reader previously switched music on, try to resume once the terminal is ready.
       Browsers may still require a gesture; the listeners above will finish arming it. */
    let savedOn = false; try { savedOn = localStorage.getItem(KEY) === 'on'; } catch (e) {}
    if (savedOn && !reduce) {
      setTimeout(() => { if (!dismissed && !wantOn) arm(); }, 650);
    }
    /* Keep the floating score control out of the hero statistics. It slides in
       once the opening key visual has left the viewport; the top-bar button
       remains available while the hero is on screen. */
    const hero = $('.hero');
    if (hero) {
      const markHero = (inside) => document.body.classList.toggle('hero-in-view', inside);
      markHero(hero.getBoundingClientRect().bottom > innerHeight * .06);
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          for (const entry of entries) markHero(entry.isIntersecting);
        }, { threshold: 0.02 });
        io.observe(hero);
      } else {
        window.addEventListener('scroll', () => markHero(hero.getBoundingClientRect().bottom > innerHeight * .06), { passive: true });
      }
    }
    syncUI();
    html.dataset.bgmApi = 'ready';
  }

  function safe(name, fn) { try { return fn(); } catch (err) { console.error('[requiem] ' + name, err); return null; } }
  /* v7: no generated embers or pointer-tilt loops. The page stays still unless the visitor acts. */
  safe('bgm', initBgm);
})();
