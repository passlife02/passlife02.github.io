/* ==========================================================================
   PASSLIFE//02 — interaction layer
   Vanilla ES2020. No dependencies, no network calls, no storage beyond a
   session flag for the opening sequence. All data comes from content.js.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.SITE_DATA || {};
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(motionQuery && motionQuery.matches);
  var isFinePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : true;

  /* ---------------------------------------------------------------- render */

  function renderStats() {
    var host = $('#heroStats');
    if (!host) return;
    var stats = Array.isArray(DATA.stats) ? DATA.stats : [];
    host.innerHTML = stats.map(function (stat, i) {
      return '<div class="stat">' +
        '<span class="stat-idx" aria-hidden="true">' + pad2(i + 1) + '</span>' +
        '<div class="stat-value">' + esc(stat.value) + '</div>' +
        '<div class="stat-label"><b>' + esc(stat.cn) + '</b><span>' + esc(stat.label) + '</span></div>' +
        '</div>';
    }).join('');
  }

  function renderPrinciples() {
    var host = $('#principles');
    if (!host) return;
    var principles = (DATA.profile && Array.isArray(DATA.profile.principles)) ? DATA.profile.principles : [];
    host.innerHTML = principles.map(function (item) {
      return '<li class="principle">' +
        '<span class="p-no">' + esc(item.no) + '</span>' +
        '<h3 class="p-title">' + esc(item.title) + '</h3>' +
        '<p class="p-line">' + esc(item.line) + '</p>' +
        '</li>';
    }).join('');
  }

  function renderTicker() {
    var host = $('#tickerTrack');
    if (!host) return;
    var phrases = [
      'OPEN SOURCE', '20 PUBLIC PROJECTS', 'TOOLS / UI / 3D / PLAY', '把想法做成能跑的东西',
      'EST. 2024', 'ALWAYS BUILDING', 'DESIGN + ENGINEERING', 'NO TRACKING / NO FRAMEWORKS'
    ];
    var half = phrases.concat(phrases);
    var all = half.concat(half);
    host.innerHTML = all.map(function (phrase) {
      return '<span class="ticker-item"><i></i>' + esc(phrase) + '</span>';
    }).join('');
  }

  function renderWorks() {
    var host = $('#worksGrid');
    if (!host) return;
    var works = Array.isArray(DATA.works) ? DATA.works : [];
    var sizeClass = { xl: 'wide', lg: 'tall', sm: 'compact' };
    host.innerHTML = works.map(function (work) {
      var art = window.makeArt ? window.makeArt(work.art) : '';
      var live = work.live ? '<span class="work-live-badge"><i></i>LIVE</span>' : '';
      return '<article class="work-card is-' + esc(sizeClass[work.size] || work.size) + ' tone-' + esc(work.tone) + '"' +
        ' data-work="' + esc(work.id) + '" data-art="' + esc(work.art) + '" data-tone="' + esc(work.tone) + '"' +
        ' data-size="' + esc(work.size) + '"' +
        ' tabindex="0" role="button" aria-haspopup="dialog"' +
        ' aria-label="打开 ' + esc(work.cn) + ' 的作品简报">' +
          '<div class="work-card-inner">' +
            '<div class="work-top">' +
              '<span class="work-no">' + esc(work.no) + '</span>' +
              '<span class="work-cat">' + esc(work.category) + '</span>' +
              live +
              '<span class="work-lang">' + esc(work.lang) + '</span>' +
            '</div>' +
            '<div class="work-art" aria-hidden="true">' + art + '</div>' +
            '<div class="work-foot">' +
              '<div class="work-title-wrap">' +
                '<div class="work-title"><strong>' + esc(work.title) + '</strong><em>' + esc(work.cn) + '</em></div>' +
                '<p class="work-tagline">' + esc(work.tagline) + '</p>' +
              '</div>' +
              '<span class="work-open" aria-hidden="true">↗</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function renderArchive() {
    var host = $('#archiveList');
    if (!host) return;
    var archive = Array.isArray(DATA.archive) ? DATA.archive : [];
    host.innerHTML = archive.map(function (item) {
      var key = String(item.langKey || 'none').toLowerCase().replace(/[^a-z0-9-]/g, '');
      return '<a class="archive-row" href="' + esc(item.repo) + '" target="_blank" rel="noopener" aria-label="' + esc(item.name + ' — ' + item.cn + '，在 GitHub 打开') + '">' +
        '<span class="a-no">' + esc(item.no) + '</span>' +
        '<div class="a-main">' +
          '<div class="a-head"><span class="a-name">' + esc(item.name) + '</span><span class="a-cn">' + esc(item.cn) + '</span></div>' +
          '<p class="a-line">' + esc(item.line) + '</p>' +
        '</div>' +
        '<span class="a-lang lang-' + key + '">' + esc(item.lang) + '</span>' +
        '<span class="a-arrow"><span>OPEN</span><i aria-hidden="true">↗</i></span>' +
        '</a>';
    }).join('');
    var count = $('#archive .archive-count');
    if (count) count.innerHTML = '<b>' + pad2(archive.length) + '</b> / ' + (archive.length + (DATA.works ? DATA.works.length : 7));
  }

  function renderModules() {
    var host = $('#modulesList');
    if (!host) return;
    var modules = Array.isArray(DATA.modules) ? DATA.modules : [];
    host.innerHTML = modules.map(function (mod) {
      return '<article class="module">' +
        '<span class="m-no">' + esc(mod.no) + '</span>' +
        '<div class="m-body">' +
          '<div class="m-title-row"><h3 class="m-name">' + esc(mod.name) + '</h3><span class="m-en">' + esc(mod.en) + '</span></div>' +
          '<p class="m-line">' + esc(mod.line) + '</p>' +
          '<div class="m-items">' + (mod.items || []).map(function (item) { return '<span class="m-item">' + esc(item) + '</span>'; }).join('') + '</div>' +
        '</div>' +
        '<span class="m-count">' + pad2(mod.count) + '<small>BUILDS</small></span>' +
        '</article>';
    }).join('');
    var totalEl = $('#moduleTotal');
    if (totalEl) totalEl.textContent = modules.reduce(function (sum, mod) { return sum + Number(mod.count || 0); }, 0);
  }

  function renderChannels() {
    var host = $('#channelGrid');
    if (!host) return;
    var channels = Array.isArray(DATA.channels) ? DATA.channels : [];
    if (!channels.length) return;
    host.innerHTML = channels.map(function (ch) {
      var linked = ch.state === 'linked' && ch.url;
      var tone = String(ch.tone || 'paper').toLowerCase().replace(/[^a-z0-9-]/g, '');
      var inner =
        '<span class="channel-code" aria-hidden="true">' + esc(ch.code) + '</span>' +
        '<span class="channel-info"><small>' + esc(ch.label) + ' / ' + esc(ch.cn) + '</small><strong>' + esc(ch.handle) + '</strong></span>' +
        '<span class="channel-state">' + (linked ? 'LINKED <i>↗</i>' : '待绑定 <i>＋</i>') + '</span>';
      if (linked) {
        return '<a class="channel-card is-linked tone-' + tone + '" href="' + esc(ch.url) + '" target="_blank" rel="noopener" title="' + esc(ch.note || '') + '">' + inner + '</a>';
      }
      return '<div class="channel-card is-pending tone-' + tone + '" role="group" aria-label="' + esc(ch.label) + '频道，' + esc(ch.handle) + '" title="' + esc(ch.note || '') + '">' + inner + '</div>';
    }).join('');
    var linkedCount = channels.filter(function (ch) { return ch.state === 'linked' && ch.url; }).length;
    var countEl = $('#channelCount');
    var totalEl = $('#channelTotal');
    if (countEl) countEl.textContent = pad2(linkedCount);
    if (totalEl) totalEl.textContent = pad2(channels.length);
  }

  function renderAll() {
    renderStats();
    renderPrinciples();
    renderTicker();
    renderWorks();
    renderArchive();
    renderModules();
    renderChannels();
    var handle = $('#handleText');
    if (handle && DATA.handle) handle.textContent = DATA.handle;
  }

  /* ------------------------------------------------------------- opening UI */

  var bootDone = false;
  var BOOT_LOGS = ['MOUNTING FILES', 'READING THE ARCHIVE', 'DRAWING THE STATION', 'READY TO EXPLORE'];

  function prepareHeroEntrance() {
    $$('.hero-enter').forEach(function (el, i) {
      el.style.setProperty('--d', (0.05 + i * 0.07).toFixed(2) + 's');
    });
  }

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    var boot = $('#boot');
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    if (boot) {
      boot.classList.add('is-done');
      if (reduceMotion) boot.hidden = true;
      else window.setTimeout(function () { boot.hidden = true; }, 900);
    }
  }

  function runBoot() {
    var boot = $('#boot');
    var bar = $('#bootBar');
    var pct = $('#bootPct');
    var log = $('#bootLog');
    if (!boot) { finishBoot(); return; }
    var seen = false;
    try { seen = window.sessionStorage.getItem('passlife02_seen_v1') === '1'; } catch (err) { /* private mode */ }
    if (reduceMotion || seen) {
      boot.hidden = true;
      finishBoot();
      return;
    }
    boot.hidden = false;
    boot.classList.remove('is-done');
    document.body.classList.add('is-loading');
    var duration = 1250;
    var start = performance.now();
    var stage = -1;
    function frame(now) {
      var t = Math.max(0, Math.min(1, (now - start) / duration));
      var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      if (bar) bar.style.transform = 'scaleX(' + eased.toFixed(4) + ')';
      if (pct) pct.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      var nextStage = Math.min(BOOT_LOGS.length - 1, Math.floor(t * BOOT_LOGS.length));
      if (nextStage !== stage) {
        stage = nextStage;
        if (log) log.textContent = BOOT_LOGS[stage];
      }
      if (t < 1) {
        window.requestAnimationFrame(frame);
      } else {
        try { window.sessionStorage.setItem('passlife02_seen_v1', '1'); } catch (err) { /* ignore */ }
        window.setTimeout(finishBoot, 180);
      }
    }
    window.requestAnimationFrame(frame);
  }

  /* ----------------------------------------------------------- header & menu */

  function initClock() {
    var el = $('#clock');
    if (!el) return;
    function tick() {
      var d = new Date(Date.now() + 8 * 3600 * 1000);
      el.textContent = d.toISOString().slice(11, 19) + ' UTC+8';
    }
    tick();
    window.setInterval(tick, 1000);
  }

  function initScrollChrome() {
    var bar = $('#scrollBar');
    var header = $('.site-header');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (bar) bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / max)).toFixed(4) + ')';
      if (header) header.classList.toggle('is-scrolled', y > 14);
    }
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();
  }

  function initActiveNav() {
    var links = $$('[data-nav]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    function activate(id) {
      links.forEach(function (link) {
        var on = link.getAttribute('data-nav') === id;
        link.classList.toggle('is-active', on);
        if (on) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activate(entry.target.getAttribute('data-section'));
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
    $$('[data-section]').forEach(function (section) { observer.observe(section); });
  }

  function initReveal() {
    var items = $$('[data-reveal]');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (item) { observer.observe(item); });
  }

  function initMenu() {
    var btn = $('#menuBtn');
    var menu = $('#mobileMenu');
    var label = btn ? $('.menu-text', btn) : null;
    if (!btn || !menu) return;
    var hideTimer = null;
    var lastFocus = null;
    function openMenu() {
      window.clearTimeout(hideTimer);
      lastFocus = document.activeElement;
      menu.hidden = false;
      document.body.classList.add('menu-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', '关闭导航菜单');
      if (label) label.textContent = 'CLOSE';
      window.requestAnimationFrame(function () {
        menu.classList.add('is-open');
        var first = $('a', menu);
        if (first) first.focus({ preventScroll: true });
      });
    }
    function closeMenu(restoreFocus) {
      if (menu.hidden) return;
      menu.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', '打开导航菜单');
      if (label) label.textContent = 'MENU';
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () {
        if (!menu.classList.contains('is-open')) menu.hidden = true;
      }, reduceMotion ? 0 : 350);
      if (restoreFocus) {
        var target = (lastFocus && document.contains(lastFocus)) ? lastFocus : btn;
        target.focus({ preventScroll: true });
      }
    }
    btn.addEventListener('click', function () {
      if (document.body.classList.contains('menu-open')) closeMenu(true);
      else openMenu();
    });
    $$('[data-menu-link]', menu).forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        var hash = link.getAttribute('href');
        var target = hash ? document.querySelector(hash) : null;
        closeMenu(false);
        window.setTimeout(function () {
          if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          if (hash && window.history && window.history.pushState) window.history.pushState(null, '', hash);
        }, 70);
      });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && document.body.classList.contains('menu-open')) closeMenu(false);
    }, { passive: true });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) closeMenu(true);
    });
  }

  /* ---------------------------------------------------------- copy & toast */

  var toastTimer = null;
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-show'); }, 2400);
  }

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    var selection = document.getSelection();
    var previous = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    if (previous && selection) {
      selection.removeAllRanges();
      selection.addRange(previous);
    }
    return ok;
  }

  function initCopy() {
    var btn = $('#copyHandle');
    if (!btn) return;
    var label = $('span', btn);
    var resetTimer = null;
    btn.addEventListener('click', function () {
      var text = (DATA.handle || 'passlife02');
      function done(ok) {
        showToast(ok ? '已复制代号 / COPIED: ' + text : '复制未成功，请手动选择代号 ' + text);
        if (ok) {
          if (label) label.textContent = '已复制';
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () { if (label) label.textContent = '复制代号'; }, 1800);
        }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }

  /* ---------------------------------------------------------- emblem 3D tilt */

  function initEmblem() {
    var card = $('#emblemCard');
    if (!card) return;
    var canHover = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : true;
    function reset() {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '42%');
    }
    card.addEventListener('pointermove', function (event) {
      if (!canHover || reduceMotion || event.pointerType === 'touch') return;
      var rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      var y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    }, { passive: true });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    if (motionQuery) {
      var onChange = function () { if (reduceMotion) reset(); };
      if (motionQuery.addEventListener) motionQuery.addEventListener('change', onChange);
      else if (motionQuery.addListener) motionQuery.addListener(onChange);
    }
  }

  /* ------------------------------------------------------------ work modal */

  var modalState = { active: null, lastFocus: null, closing: false, timer: null };

  function modalBodyHTML(work) {
    var art = window.makeArt ? window.makeArt(work.art) : '';
    var links = [];
    if (work.live) {
      links.push('<a class="primary" href="' + esc(work.live) + '" target="_blank" rel="noopener">在线体验 LIVE DEMO <span aria-hidden="true">↗</span></a>');
    }
    links.push('<a class="' + (work.live ? '' : 'primary') + '" href="' + esc(work.repo) + '" target="_blank" rel="noopener">查看源码 GITHUB REPO <span aria-hidden="true">↗</span></a>');
    return '' +
      '<div class="modal-art" aria-hidden="true">' + art + '</div>' +
      '<div class="modal-content">' +
        '<p class="modal-cat">' + esc(work.category) + ' <span>//</span> ' + esc(work.lang) + '</p>' +
        '<h2 class="modal-title serif" id="modalTitle">' + esc(work.cn) + '</h2>' +
        '<p class="modal-alias">' + esc(work.title) + '<span>/ ' + esc(work.no) + '</span></p>' +
        '<p class="modal-tagline">' + esc(work.tagline) + '</p>' +
        '<div class="modal-cols">' +
          '<div class="modal-brief">' +
            '<h3>任务简报 <span>// BRIEF</span></h3>' +
            '<p>' + esc(work.brief) + '</p>' +
            '<h3>实现要点 <span>// NOTES</span></h3>' +
            '<ul>' + (work.bullets || []).map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('') + '</ul>' +
          '</div>' +
          '<aside class="modal-aside" aria-label="项目信息与链接">' +
            '<dl>' +
              '<div><dt>ROLE</dt><dd>' + esc(work.role) + '</dd></div>' +
              '<div><dt>YEAR / SNAPSHOT</dt><dd>2026 / 12.26</dd></div>' +
              '<div><dt>STATUS</dt><dd>' + (work.live ? 'LIVE · OPEN TO PLAY' : 'SOURCE · OPEN TO READ') + '</dd></div>' +
            '</dl>' +
            '<div class="modal-stack"><h3>STACK <span>// 技术栈</span></h3><div>' +
              (work.stack || []).map(function (item) { return '<span>' + esc(item) + '</span>'; }).join('') +
            '</div></div>' +
            '<div class="modal-actions">' + links.join('') + '</div>' +
          '</aside>' +
        '</div>' +
        '<p class="modal-footnote">FACTS CHECKED AGAINST GITHUB @PASSLIFE02 · 2026.12.26 · 图形均为原创 SVG，与任何游戏公司无关。</p>' +
      '</div>';
  }

  function clearModalInline(dialog) {
    if (!dialog) return;
    dialog.style.transition = '';
    dialog.style.transform = '';
    dialog.style.opacity = '';
    dialog.style.transformOrigin = '';
  }

  function getFocusable(root) {
    return $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', root).filter(function (el) {
      return !el.hidden && el.getClientRects().length > 0;
    });
  }

  function openWork(id, trigger) {
    var modal = $('#workModal');
    var dialog = $('#modalDialog');
    var body = $('#modalBody');
    var no = $('#modalNo');
    if (!modal || !dialog || !body) return;
    var works = Array.isArray(DATA.works) ? DATA.works : [];
    var work = works.filter(function (item) { return item.id === id; })[0];
    if (!work) return;
    window.clearTimeout(modalState.timer);
    modalState.active = work;
    modalState.lastFocus = trigger || document.activeElement;
    modalState.closing = false;
    if (no) no.textContent = work.no;
    body.innerHTML = modalBodyHTML(work);
    clearModalInline(dialog);
    modal.classList.remove('is-closing', 'is-open');
    modal.hidden = false;
    dialog.scrollTop = 0;
    document.body.classList.add('modal-open');

    var sourceRect = trigger && trigger.getBoundingClientRect ? trigger.getBoundingClientRect() : null;
    var dialogRect = dialog.getBoundingClientRect();
    var rect = dialogRect;
    var flipped = false;
    if (!reduceMotion && sourceRect && sourceRect.width > 0 && rect.width > 0 && rect.height > 0) {
      var dx = (sourceRect.left + sourceRect.width / 2) - (rect.left + rect.width / 2);
      var dy = (sourceRect.top + sourceRect.height / 2) - (rect.top + rect.height / 2);
      var sx = Math.max(0.08, Math.min(1, sourceRect.width / rect.width));
      var sy = Math.max(0.08, Math.min(1, sourceRect.height / rect.height));
      dialog.style.transition = 'none';
      dialog.style.transformOrigin = 'center center';
      dialog.style.opacity = '0';
      dialog.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')';
      void dialog.offsetWidth;
      dialog.style.transition = 'opacity .24s ease, transform .34s cubic-bezier(.2,.8,.3,1)';
      dialog.style.transform = 'none';
      dialog.style.opacity = '1';
      flipped = true;
    }
    modal.classList.add('is-open');
    window.requestAnimationFrame(function () {
      try { dialog.focus({ preventScroll: true }); } catch (err) { dialog.focus(); }
    });
    if (flipped) {
      modalState.timer = window.setTimeout(function () {
        if (!modalState.closing) clearModalInline(dialog);
      }, 390);
    }
  }

  function closeWork() {
    var modal = $('#workModal');
    var dialog = $('#modalDialog');
    if (!modal || !dialog || modal.hidden || modalState.closing || !modalState.active) return;
    modalState.closing = true;
    window.clearTimeout(modalState.timer);
    var active = modalState.active;
    var source = $('[data-work="' + active.id + '"]');
    modal.classList.add('is-closing');
    var rect = dialog.getBoundingClientRect();
    var sourceRect = source && source.getBoundingClientRect ? source.getBoundingClientRect() : null;
    var flipped = false;
    if (!reduceMotion && sourceRect && rect.width > 0 && rect.height > 0) {
      var dx = (sourceRect.left + sourceRect.width / 2) - (rect.left + rect.width / 2);
      var dy = (sourceRect.top + sourceRect.height / 2) - (rect.top + rect.height / 2);
      var sx = Math.max(0.08, Math.min(1, sourceRect.width / rect.width));
      var sy = Math.max(0.08, Math.min(1, sourceRect.height / rect.height));
      dialog.style.transition = 'opacity .28s cubic-bezier(.4,0,.7,.3), transform .28s cubic-bezier(.4,0,.7,.3)';
      dialog.style.transformOrigin = 'center center';
      dialog.style.opacity = '0';
      dialog.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(4) + ', ' + sy.toFixed(4) + ')';
      flipped = true;
    }
    modalState.timer = window.setTimeout(function () {
      modal.hidden = true;
      modal.classList.remove('is-open', 'is-closing');
      clearModalInline(dialog);
      document.body.classList.remove('modal-open');
      var target = modalState.lastFocus;
      modalState.active = null;
      modalState.closing = false;
      if (target && document.contains(target) && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
      }
    }, reduceMotion ? 0 : (flipped ? 300 : 290));
  }

  function initModal() {
    var modal = $('#workModal');
    var dialog = $('#modalDialog');
    var grid = $('#worksGrid');
    if (!modal || !dialog || !grid) return;
    grid.addEventListener('click', function (event) {
      var card = event.target.closest ? event.target.closest('[data-work]') : null;
      if (card && grid.contains(card)) openWork(card.getAttribute('data-work'), card);
    });
    grid.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var card = event.target.closest ? event.target.closest('[data-work]') : null;
      if (!card || card !== event.target) return;
      event.preventDefault();
      openWork(card.getAttribute('data-work'), card);
    });
    $$('[data-modal-close]', modal).forEach(function (el) {
      el.addEventListener('click', closeWork);
    });
    document.addEventListener('keydown', function (event) {
      if (modal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeWork();
        return;
      }
      if (event.key !== 'Tab') return;
      var focusable = getFocusable(dialog);
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      var current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || current === dialog || !dialog.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last) {
        event.preventDefault();
        first.focus();
      } else if (current === dialog) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------------------------------------------------------- star trail */

  function initTrail() {
    var canvas = $('#trailCanvas');
    var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;
    var enabled = isFinePointer && !reduceMotion;
    function setVisible() {
      canvas.style.display = (isFinePointer && !reduceMotion) ? 'block' : 'none';
      if (!isFinePointer || reduceMotion) {
        dots.length = 0;
        ctx.clearRect(0, 0, viewW, viewH);
      }
    }

    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var viewW = window.innerWidth;
    var viewH = window.innerHeight;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // 预渲染 64px 径向渐变 sprite：暗区用白金星屑，浅色区用墨黑星屑 + 信号黄光晕。
    function makeSprite(isDark) {
      var c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      var sctx = c.getContext('2d');
      var g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      if (isDark) {
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.2, 'rgba(255,250,220,0.88)');
        g.addColorStop(0.5, 'rgba(245,233,78,0.34)');
        g.addColorStop(1, 'rgba(245,233,78,0)');
      } else {
        g.addColorStop(0, 'rgba(11,15,13,0.94)');
        g.addColorStop(0.2, 'rgba(11,15,13,0.72)');
        g.addColorStop(0.5, 'rgba(242,238,0,0.5)');
        g.addColorStop(1, 'rgba(242,238,0,0)');
      }
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 64, 64);
      return c;
    }
    var spriteDark = makeSprite(true);
    var spriteLight = makeSprite(false);
    var trailDark = true;

    var dots = [];
    var MAX_DOTS = 40;
    var px = 0, py = 0, hasPoint = false;

    function spawn(x, y, dx, dy, mag, count) {
      var nx = dx / (mag || 1);
      var ny = dy / (mag || 1);
      for (var i = 0; i < count; i++) {
        if (dots.length >= MAX_DOTS) dots.shift();
        var life = 0.55 + Math.random() * 0.9;
        var r = 0.7 + Math.pow(Math.random(), 2.1) * 2.9;
        var speed = 0.3 + Math.random() * 0.95;
        var spread = (Math.random() - 0.5) * 0.95;
        dots.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: nx * speed - ny * spread,
          vy: ny * speed + nx * spread * 0.35 - 0.16,
          life: life,
          maxLife: life,
          r: r,
          alpha: 1,
          tw: 5.5 + Math.random() * 7,
          phase: Math.random() * Math.PI * 2,
          star: Math.random() < 0.66
        });
      }
    }

    function drawStar(d) {
      var len = d.r * 2.6;
      var wid = d.r * 0.34;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(Math.atan2(d.vy, d.vx));
      ctx.globalAlpha = d.alpha * 0.72;
      ctx.fillStyle = trailDark ? 'rgba(255,255,255,0.58)' : 'rgba(11,15,13,0.62)';
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(0, wid);
      ctx.lineTo(-len * 0.36, 0);
      ctx.lineTo(0, -wid);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawDot(d) {
      var size = d.r * 8.5;
      ctx.save();
      ctx.globalAlpha = d.alpha * 0.9;
      ctx.drawImage(trailDark ? spriteDark : spriteLight, d.x - size / 2, d.y - size / 2, size, size);
      ctx.restore();
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
      last = now;
      if (dots.length) {
        ctx.clearRect(0, 0, viewW, viewH);
        for (var i = dots.length - 1; i >= 0; i--) {
          var d = dots[i];
          d.life -= dt;
          if (d.life <= 0) { dots.splice(i, 1); continue; }
          var drag = Math.pow(0.972, dt * 60);
          d.vx *= drag;
          d.vy = d.vy * drag + 0.014 * dt * 60;
          d.x += d.vx * dt * 60;
          d.y += d.vy * dt * 60;
          d.alpha = Math.max(0, d.life / d.maxLife) * (0.75 + 0.25 * Math.sin(now / 1000 * d.tw + d.phase));
          var tail = d.r * 2.6;
          ctx.save();
          ctx.globalAlpha = d.alpha * 0.16;
          ctx.drawImage(sprite, d.x - tail * 0.8, d.y - d.r * 1.1, tail * 1.6 + 12, d.r * 2.2 + 8);
          ctx.restore();
          if (d.star) drawStar(d); else drawDot(d);
          if (d.r > 2.1) {
            ctx.save();
            ctx.globalAlpha = d.alpha * 0.16;
            var glow = d.r * 4.4;
            ctx.drawImage(sprite, d.x - glow / 2, d.y - glow / 2, glow, glow);
            ctx.restore();
          }
        }
      }
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);

    window.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      if (!enabled || document.hidden) { hasPoint = false; return; }
      var x = event.clientX;
      var y = event.clientY;
      var under = document.elementFromPoint(x, y);
      trailDark = document.body.classList.contains('is-loading') ||
        document.body.classList.contains('menu-open') ||
        document.body.classList.contains('modal-open') ||
        !!(under && under.closest && under.closest('.works, .site-footer'));
      if (!hasPoint) { px = x; py = y; hasPoint = true; return; }
      var dx = x - px;
      var dy = y - py;
      var mag = Math.hypot(dx, dy);
      if (mag > 0.5) {
        var count = Math.min(9, Math.floor(mag / 7) + 1 + (mag > 18 ? 4 : 0) + (mag > 42 ? 6 : 0));
        spawn(x, y, dx, dy, mag, count);
        px = x;
        py = y;
      }
    }, { passive: true, capture: true });

    window.addEventListener('pointerleave', function () { hasPoint = false; }, { passive: true });
    document.addEventListener('visibilitychange', function () { last = performance.now(); hasPoint = false; }, { passive: true });
    if (motionQuery) {
      var onMotionChange = function () {
        enabled = isFinePointer && !reduceMotion;
        setVisible();
      };
      if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
      else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
    }
    setVisible();
  }

  /* --------------------------------------------------------------- init */

  function watchMotionPreference() {
    if (!motionQuery) return;
    var onChange = function (event) {
      reduceMotion = event.matches;
      // CSS handles most changes. Reveal items become visible via the media query;
      // remove stale observers' hidden state so toggling back never hides content.
      if (reduceMotion) {
        $$('[data-reveal]').forEach(function (item) { item.classList.add('is-visible'); });
      }
    };
    if (motionQuery.addEventListener) motionQuery.addEventListener('change', onChange);
    else if (motionQuery.addListener) motionQuery.addListener(onChange);
  }

  function init() {
    document.documentElement.classList.remove('no-js');
    document.documentElement.classList.add('js');
    prepareHeroEntrance();
    renderAll();
    initClock();
    initScrollChrome();
    initActiveNav();
    initReveal();
    initMenu();
    initCopy();
    initEmblem();
    initModal();
    initTrail();
    watchMotionPreference();
    runBoot();
    // Make anchor jumps land below the fixed header after fonts have settled.
    if (window.location.hash) {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) window.setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 80);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
