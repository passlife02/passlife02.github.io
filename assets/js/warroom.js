/* ==========================================================================
   PASSLIFE // 02 — FEUERWERK · warroom.js
   The 20-coordinate tactical map ("Lagekarte"): SVG route, draggable pins,
   prev/next + keyboard dispatch, and live electrical panel.
   ========================================================================== */
(function () {
  'use strict';

  const D = window.SITE_DATA || {};
  const WORKS = (D.works || []).concat(D.archive || []);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const M = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = () => M.matches;

  // Five columns × four rows; the route snakes from M-01 (bottom-left) to M-20 (top-left).
  const COLS = [118, 318, 518, 718, 918];
  const ROWS = [432, 352, 254, 168];
  const JIT = [[0, 10, -8, 6, -4], [0, -8, 8, -2, 4], [0, 8, -6, 4, -4], [0, -6, 6, -2, 4]];
  const POINTS = [
    { id: 'automoth', row: 3, col: 0 },
    { id: 'ad-delivery-admin', row: 3, col: 1 },
    { id: 'ares-virus-arena', row: 3, col: 2 },
    { id: 'smart-site-plc-gateway', row: 3, col: 3 },
    { id: 'holomend', row: 3, col: 4 },
    { id: 'kotoba', row: 2, col: 4 },
    { id: 'yuketang-reader', row: 2, col: 3 },
    { id: 'campus-network-ensp', row: 2, col: 2 },
    { id: 'arena-netcode', row: 2, col: 1 },
    { id: 'adv-studio', row: 2, col: 0 },
    { id: 'fmtport', row: 1, col: 0 },
    { id: 'netops-lab', row: 1, col: 1 },
    { id: 'oee-lab', row: 1, col: 2 },
    { id: 'io-table-toolkit', row: 1, col: 3 },
    { id: 'skbjy', row: 1, col: 4 },
    { id: 'clipchef', row: 0, col: 4 },
    { id: 'miniport', row: 0, col: 3 },
    { id: 'facetfolk', row: 0, col: 2 },
    { id: 'weft', row: 0, col: 1 },
    { id: 'mythlings', row: 0, col: 0 }
  ].map((p) => {
    const raw = WORKS.find((x) => x.id === p.id) || {};
    // Archive records use `name` / `line` while featured works use `title` / `tagline`.
    // Normalize here so map labels, the panel headline and the modal never receive undefined text.
    const w = Object.assign({}, raw, {
      id: p.id,
      title: raw.title || raw.name || p.id,
      cn: raw.cn || raw.title || raw.name || p.id,
      tagline: raw.tagline || raw.line || raw.desc || raw.description || '',
      stack: raw.stack || [raw.lang || 'SOURCE', 'FIELD ARCHIVE']
    });
    return Object.assign({}, p, { x: COLS[p.col] + JIT[p.row][p.col] / 2, y: ROWS[p.row] + JIT[p.row][p.col], w: w });
  });

  let cur = 0;

  function routePath(pts) {
    let d = 'M ' + pts[0].x + ' ' + pts[0].y;
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      d += ' Q ' + pts[i].x + ' ' + pts[i].y + ' ' + xc + ' ' + yc;
    }
    const last = pts[pts.length - 1];
    d += ' L ' + last.x + ' ' + last.y;
    return d;
  }

  function drawLines() {
    const svg = $('#warLines');
    if (!svg) return;
    const path = routePath(POINTS);
    let arrows = '';
    // small directional chevrons along the route
    for (let i = 1; i < POINTS.length - 1; i += 2) {
      const a = POINTS[i], b = POINTS[i + 1];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      arrows += '<polygon points="-5,-3.5 5,0 -5,3.5" fill="#ffdc96" stroke="#0b1012" stroke-width="0.7" transform="translate(' + mx.toFixed(1) + ' ' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')"/>';
    }
    // six-pointed compass star + field registration marks
    const cx = 846, cy = 94;
    let ticks = '';
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12, r1 = 29, r2 = k % 6 === 0 ? 39 : 34;
      ticks += '<line x1="' + (cx + Math.cos(a) * r1).toFixed(1) + '" y1="' + (cy + Math.sin(a) * r1).toFixed(1) + '" x2="' + (cx + Math.cos(a) * r2).toFixed(1) + '" y2="' + (cy + Math.sin(a) * r2).toFixed(1) + '"/>';
    }
    svg.innerHTML = [
      '<defs>',
      '<pattern id="wm-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="rgba(214,173,92,.24)" stroke-width="1"/></pattern>',
      '<pattern id="wm-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.9" fill="rgba(123,215,209,.32)"/></pattern>',
      '<linearGradient id="wm-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a4b56" stop-opacity=".32"/><stop offset="1" stop-color="#0a1a20" stop-opacity=".68"/></linearGradient>',
      '</defs>',
      // base tone areas
      '<rect x="0" y="0" width="1040" height="560" fill="rgba(7,13,15,.12)"/>',
      '<polygon points="0,448 190,476 320,452 470,490 640,462 800,492 1040,458 1040,560 0,560" fill="url(#wm-water)"/>',
      '<polygon points="0,0 302,0 224,160 86,214 0,184" fill="url(#wm-hatch)" opacity=".54"/>',
      '<polygon points="1040,318 1040,468 878,440 806,354 902,296" fill="url(#wm-hatch)" opacity=".47"/>',
      '<polygon points="826,0 1040,0 1040,146 902,120" fill="url(#wm-dots)" opacity=".8"/>',
      '<polygon points="18,512 240,520 190,560 18,560" fill="rgba(192,40,31,.22)"/>',
      // main grid every 80 units
      '<g stroke="rgba(123,215,209,.09)" stroke-width="0.8">' + Array.from({ length: 12 }, (_, i) => '<line x1="' + (i * 80 + 40) + '" y1="0" x2="' + (i * 80 + 40) + '" y2="560"/>').join('') + Array.from({ length: 7 }, (_, i) => '<line x1="0" y1="' + (i * 80 + 20) + '" x2="1040" y2="' + (i * 80 + 20) + '"/>').join('') + '</g>',
      // topographic contours
      '<g fill="none" stroke="rgba(123,215,209,.16)" stroke-width="1.1">',
      '<path d="M-20 96 C 112 44 210 132 350 96 S 604 42 724 88 S 936 128 1060 74"/>',
      '<path d="M-20 150 C 120 100 222 186 380 142 S 640 92 760 132 S 946 170 1060 124"/>',
      '<path d="M-20 212 C 180 158 262 224 430 190 S 680 150 790 196 S 970 220 1060 184"/>',
      '<path d="M-20 338 C 150 300 236 352 400 322 S 660 274 810 318 S 976 338 1060 304"/>',
      '<path d="M-20 398 C 120 358 250 414 420 378 S 700 342 850 380 S 980 398 1060 368"/>',
      '<path d="M-20 458 C 120 434 250 480 410 450 S 700 418 850 458 S 990 470 1060 442"/>',
      '<ellipse cx="248" cy="480" rx="120" ry="34" transform="rotate(-8 248 480)"/>',
      '<ellipse cx="248" cy="480" rx="72" ry="19" transform="rotate(-8 248 480)"/>',
      '<ellipse cx="884" cy="182" rx="78" ry="46" transform="rotate(14 884 182)"/>',
      '<ellipse cx="884" cy="182" rx="48" ry="27" transform="rotate(14 884 182)"/>',
      '</g>',
      // coastline & waves
      '<path d="M0 448 C 110 432 180 466 300 450 S 500 470 620 452 S 850 478 1040 452" fill="none" stroke="rgba(123,215,209,.32)" stroke-width="1.3"/>',
      '<g fill="none" stroke="rgba(123,215,209,.24)" stroke-width="1" stroke-dasharray="1 5">',
      '<path d="M0 474 C 110 458 180 492 300 476 S 500 496 620 478 S 850 504 1040 478"/>',
      '<path d="M0 500 C 110 484 180 518 300 502 S 500 522 620 504 S 850 530 1040 504"/>',
      '<path d="M0 526 C 110 510 180 544 300 528 S 500 548 620 530 S 850 556 1040 530"/>',
      '</g>',
      // administrative boundary
      '<path d="M 54 84 L 54 510 M 988 64 L 988 512 M 54 92 L 988 92 M 54 504 L 988 504" fill="none" stroke="rgba(214,173,92,.26)" stroke-width="1" stroke-dasharray="14 4 2 4"/>',
      // route shadow, main route, dashed light
      '<path d="' + path + '" fill="none" stroke="#060a0c" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>',
      '<path d="' + path + '" fill="none" stroke="#8a6525" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".88"/>',
      '<path class="wm-route" d="' + path + '" fill="none" stroke="#f3c971" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="11 7"/>',
      arrows,
      // compass rose
      '<g transform="translate(' + cx + ' ' + cy + ')" opacity=".88">',
      '<g stroke="rgba(239,232,216,.62)" stroke-width="1">' + ticks + '</g>',
      '<circle r="26" fill="rgba(7,13,15,.75)" stroke="rgba(214,173,92,.5)" stroke-width="1"/>',
      '<polygon points="0,-30 6,-5 0,0 -6,-5" fill="#f3c971"/><polygon points="0,20 6,5 0,0 -6,5" fill="rgba(239,232,216,.25)"/>',
      '<path d="M-19 0 H19 M0 -18 V18" stroke="rgba(123,215,209,.55)" stroke-width="0.8"/>',
      '<text x="0" y="-44" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="10" fill="#ffdc96" letter-spacing="2">N</text>',
      '</g>',
      // typographic map marks
      '<g font-family="ui-monospace,Consolas,monospace" fill="rgba(239,232,216,.48)" font-size="9" letter-spacing="1.6">',
      '<text x="70" y="40">/// KARTE 02 — OPERATIONSGEBIET</text>',
      '<text x="70" y="56" fill="rgba(123,215,209,.55)">PROJEKTION: FLACH · MASSSTAB: 1 : 02 · BLATT 04 × 05</text>',
      '<text x="70" y="130" fill="rgba(214,173,92,.72)">ACHSE I — AUFSTELLUNG</text>',
      '<text x="800" y="416" fill="rgba(214,173,92,.65)">SEKTOR OST / 05</text>',
      '<text x="788" y="502" fill="rgba(123,215,209,.52)">KÜSTENLINIE 31°14′ N</text>',
      '<text x="70" y="536" fill="rgba(239,232,216,.34)">0 — 10 — 20 — 30 — 40 KM</text>',
      '</g>',
      '<g stroke="rgba(214,173,92,.46)" stroke-width="1"><path d="M54 44 V28 M54 44 H70 M988 44 V28 M988 44 H972 M54 522 V538 M54 522 H70 M988 522 V538 M988 522 H972"/></g>'
    ].join('');
  }

  function renderNodes() {
    const host = $('#warNodes');
    if (!host) return;
    host.innerHTML = POINTS.map((p, i) => {
      const w = p.w;
      return '<button class="wnode' + (i === 0 ? ' is-featured is-active' : '') + '" type="button" data-index="' + i + '" style="left:' + (p.x / 1040 * 100).toFixed(2) + '%;top:' + (p.y / 560 * 100).toFixed(2) + '%" aria-label="坐标 ' + pad(i + 1) + '：' + esc(w.title + ' ' + w.cn) + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' +
        '<i></i><b>' + pad(i + 1) + '</b><span class="wn-label">' + esc(w.title) + '</span></button>';
    }).join('');
  }

  function keepActiveVisible(node) {
    const vp = $('#warViewport');
    if (!vp || !node) return;
    const left = vp.scrollLeft, width = vp.clientWidth;
    const center = node.offsetLeft + 13;
    if (center - 44 < left) vp.scrollTo({ left: Math.max(0, center - 70), behavior: reduce() ? 'auto' : 'smooth' });
    else if (center + 44 > left + width) vp.scrollTo({ left: Math.min(vp.scrollWidth - width, center + 54 - width), behavior: reduce() ? 'auto' : 'smooth' });
  }

  function setPanel(p) {
    const w = p.w;
    const set = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
    set('#wpGhost', pad(cur + 1));
    set('#wpNo', w.no || ('A.' + pad(cur + 8)));
    set('#wpKind', 'SELECTED');
    set('#wpCoord', pad(cur + 1) + ' / ' + pad(POINTS.length));
    set('#wpKicker', w.category || 'FIELD ARCHIVE');
    set('#wpTitle', w.title);
    set('#wpCn', w.cn);
    set('#wpLine', w.tagline || w.line || '');
    const tags = $('#wpTags');
    if (tags) tags.innerHTML = (w.stack || [w.lang || 'SOURCE', 'FIELD RECORD']).slice(0, 4).map((t) => '<span>' + esc(t) + '</span>').join('');
    const actions = $('#wpActions');
    if (actions) {
      let h = '';
      if (w.live) h += '<a class="btn btn-gold" href="' + esc(w.live) + '" target="_blank" rel="noopener"><span>进入实机 DEMO</span><i>↗</i></a>';
      h += '<a class="btn btn-outline" href="' + esc(w.repo) + '" target="_blank" rel="noopener"><span>查看源码仓库</span><i>↗</i></a>';
      h += '<button class="btn btn-outline" type="button" data-open-work="' + esc(w.id) + '"><span>调阅完整任务简报</span><i>↗</i></button>';
      actions.innerHTML = h;
    }
    set('#warCounter', pad(cur + 1) + ' / ' + pad(POINTS.length));
  }

  function select(idx, opts) {
    opts = opts || {};
    if (!POINTS.length) return;
    cur = ((idx % POINTS.length) + POINTS.length) % POINTS.length;
    const p = POINTS[cur];
    $$('.wnode').forEach((n, i) => {
      const on = i === cur;
      n.classList.toggle('is-active', on);
      n.classList.toggle('is-featured', on || i === 0);
      if (on) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
    });
    setPanel(p);
    const panel = $('#warPanel');
    if (panel && !opts.silent && !reduce() && panel.animate) {
      panel.animate([
        { opacity: 0.25, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 330, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    const ghost = $('#wpGhost');
    if (ghost && !opts.silent && !reduce() && ghost.animate) {
      ghost.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    if (opts.scroll) keepActiveVisible($$('.wnode')[cur]);
  }

  function initDrag() {
    const vp = $('#warViewport');
    if (!vp) return;
    let down = false, startX = 0, startLeft = 0, moved = false, pid = null;
    vp.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      down = true; moved = false; pid = e.pointerId; startX = e.clientX; startLeft = vp.scrollLeft;
      vp.classList.add('is-dragging');
      try { vp.setPointerCapture(pid); } catch (err) {}
    });
    vp.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      vp.scrollLeft = startLeft - dx;
    });
    function end(e) {
      if (!down) return;
      down = false;
      vp.classList.remove('is-dragging');
      if (moved) { vp.dataset.dragged = '1'; setTimeout(() => { delete vp.dataset.dragged; }, 40); }
      try { vp.releasePointerCapture(pid); } catch (err) {}
    }
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', end);
    vp.addEventListener('pointerleave', (e) => { if (down && e.buttons === 0) end(e); });
  }

  function initTilt() {
    const scene = $('.war-scene'), tilt = $('#warTilt');
    if (!scene || !tilt) return;
    const base = 'perspective(1500px) rotateX(1.6deg) rotateY(-1.2deg)';
    tilt.style.transform = base;
    if (reduce()) return;
    scene.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(1500px) rotateX(' + (1.6 - y * 2.4).toFixed(2) + 'deg) rotateY(' + (-1.2 + x * 3.0).toFixed(2) + 'deg)';
    });
    scene.addEventListener('pointerleave', () => { tilt.style.transform = base; });
  }

  function init() {
    if (!POINTS.length) return;
    drawLines();
    renderNodes();
    initDrag();
    initTilt();
    select(0, { silent: true });
    const host = $('#warNodes');
    host && host.addEventListener('click', (e) => {
      const n = e.target.closest('.wnode'); if (!n) return;
      const vp = $('#warViewport'); if (vp && vp.dataset.dragged) return;
      select(Number(n.dataset.index), { scroll: false });
    });
    $('#warPrev') && $('#warPrev').addEventListener('click', () => select(cur - 1, { scroll: true }));
    $('#warNext') && $('#warNext').addEventListener('click', () => select(cur + 1, { scroll: true }));
    const actions = $('#wpActions');
    actions && actions.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open-work]'); if (!b) return;
      if (typeof window.AF_openWork === 'function') window.AF_openWork(b.dataset.openWork, b);
    });
    document.addEventListener('keydown', (e) => {
      if (document.body.classList.contains('modal-open') || document.body.classList.contains('menu-open')) return;
      const a = document.activeElement;
      if (!a || !a.closest || !a.closest('#warroom')) return;
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); select(cur + 1, { scroll: true }); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); select(cur - 1, { scroll: true }); }
      else if (e.key === 'Home') { e.preventDefault(); select(0, { scroll: true }); }
      else if (e.key === 'End') { e.preventDefault(); select(POINTS.length - 1, { scroll: true }); }
    });
    const vp = $('#warViewport');
    if (vp) {
      vp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); select(cur + (e.key === 'ArrowRight' ? 1 : -1), { scroll: true });
        }
      });
    }
  }

  window.AF_WARROOM = {
    points: POINTS,
    select: (idOrIndex) => {
      const idx = typeof idOrIndex === 'number' ? idOrIndex : POINTS.findIndex((p) => p.id === idOrIndex);
      if (idx >= 0) select(idx, { scroll: true });
      return idx;
    },
    get index() { return cur; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
