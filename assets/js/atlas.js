/* Field Atlas — interactive 20-coordinate project map for passlife02.github.io
   Vanilla JS, no dependencies. All coordinates and labels come from SITE_DATA. */
(function () {
  'use strict';

  var data = window.SITE_DATA;
  if (!data) return;

  var W = 1040, H = 560;
  var POINTS = [
    { id: 'automoth', x: 110, y: 394 },
    { id: 'ad-delivery-admin', x: 172, y: 442 },
    { id: 'fmtport', x: 234, y: 398 },
    { id: 'miniport', x: 296, y: 446 },
    { id: 'smart-site-plc-gateway', x: 362, y: 402 },
    { id: 'oee-lab', x: 426, y: 448 },
    { id: 'io-table-toolkit', x: 488, y: 404 },
    { id: 'netops-lab', x: 552, y: 446 },
    { id: 'campus-network-ensp', x: 614, y: 402 },
    { id: 'ares-virus-arena', x: 690, y: 446 },
    { id: 'arena-netcode', x: 752, y: 394 },
    { id: 'adv-studio', x: 812, y: 444 },
    { id: 'skbjy', x: 892, y: 384 },
    { id: 'holomend', x: 856, y: 304 },
    { id: 'kotoba', x: 786, y: 256 },
    { id: 'yuketang-reader', x: 714, y: 308 },
    { id: 'mythlings', x: 650, y: 242 },
    { id: 'weft', x: 584, y: 292 },
    { id: 'facetfolk', x: 522, y: 234 },
    { id: 'clipchef', x: 462, y: 304 }
  ];

  var works = data.works || [];
  var archive = data.archive || [];
  var modules = data.modules || [];
  var workMap = {};
  var archiveMap = {};
  works.forEach(function (w) { workMap[w.id] = w; });
  archive.forEach(function (a) { archiveMap[a.id] = a; });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  function moduleFor(id) {
    for (var i = 0; i < modules.length; i++) {
      if ((modules[i].items || []).indexOf(id) >= 0) return modules[i];
    }
    return null;
  }

  var entries = POINTS.map(function (p, index) {
    var work = workMap[p.id];
    var item = work || archiveMap[p.id];
    if (!item) return null;
    var isWork = !!work;
    return {
      id: p.id, x: p.x, y: p.y, index: index,
      isWork: isWork,
      item: item,
      no: item.no || (isWork ? 'W' : 'A'),
      title: isWork ? item.title : item.name,
      cn: item.cn || '',
      line: isWork ? item.tagline : item.line,
      mod: moduleFor(p.id)
    };
  }).filter(Boolean);

  /* ---------- SVG map drawing ---------- */

  function smoothPath(points) {
    if (points.length < 2) return '';
    var d = 'M' + points[0].x + ' ' + points[0].y;
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2] || p2;
      var t = 0.22;
      var c1x = p1.x + (p2.x - p0.x) * t;
      var c1y = p1.y + (p2.y - p0.y) * t;
      var c2x = p2.x - (p3.x - p1.x) * t;
      var c2y = p2.y - (p3.y - p1.y) * t;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ',' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ',' + p2.x + ' ' + p2.y;
    }
    return d;
  }

  function buildMap() {
    var svg = document.getElementById('atlasSvg');
    if (!svg) return;
    var route = smoothPath([{ x: 52, y: 460 }].concat(entries).concat([{ x: 402, y: 244 }]));
    var contour = [
      'M-30 104C92 48 180 156 300 94S516 42 644 116 858 68 1070 138',
      'M-20 144C94 90 194 196 314 136S520 84 658 154 866 112 1060 174',
      'M-40 338C82 284 180 334 288 298S444 280 552 328 732 344 864 310 982 302 1080 322',
      'M-20 374C96 326 196 368 292 336S448 322 566 362 748 378 886 344 984 342 1064 358',
      'M24 214C124 166 226 208 326 186S490 202 600 174 770 200 890 152 980 128 1040 136',
      'M28 246C120 206 222 244 330 222S500 238 614 206 788 228 896 188 990 178 1046 184'
    ].join('');
    var svgMarkup = [
      '<defs>',
      '<pattern id="atlasDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#0b0f0c" opacity=".28"/></pattern>',
      '<pattern id="atlasGrid" width="52" height="52" patternUnits="userSpaceOnUse"><path d="M52 0H0V52" fill="none" stroke="#0b0f0c" stroke-opacity=".12" stroke-width="1"/><path d="M0 0h5M0 0v5" stroke="#0b0f0c" stroke-opacity=".4" stroke-width="1"/></pattern>',
      '<pattern id="atlasHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="10" fill="#0b0f0c" opacity=".16"/></pattern>',
      '<linearGradient id="atlasWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9dce2"/><stop offset="1" stop-color="#90c6d1"/></linearGradient>',
      '<filter id="atlasNodeShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="0" flood-color="#0b0f0c" flood-opacity=".25"/></filter>',
      '</defs>',
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#e7e6df"/>',
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#atlasGrid)"/>',
      '<rect x="520" y="78" width="380" height="260" fill="url(#atlasDots)" opacity=".7"/>',
      '<rect x="24" y="352" width="350" height="156" fill="url(#atlasDots)" opacity=".55"/>',
      '<rect x="20" y="22" width="10" height="10" fill="#0b0f0c"/><rect x="36" y="22" width="5" height="10" fill="#0b0f0c"/>',
      '<path d="M36 34h24v2H36zM36 39h13v2H36z" fill="#0b0f0c"/>',
      '<text x="1012" y="38" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="9" letter-spacing="1.6" fill="#0b0f0c" opacity=".68">SHEET 02 / FIELD ATLAS / REV. 2026.12</text>',
      '<text x="1012" y="55" text-anchor="end" font-family="JetBrains Mono,monospace" font-size="8" letter-spacing="1.2" fill="#0b0f0c" opacity=".46">PROJECTION: FLAT LOGIC — DATUM: GITHUB</text>',
      /* giant technical rings on the right */
      '<g fill="none" stroke="#0b0f0c" opacity=".2">',
      '<circle cx="858" cy="176" r="210" stroke-width="1" stroke-dasharray="2 8"/>',
      '<circle cx="858" cy="176" r="166" stroke-width="1"/>',
      '<circle cx="858" cy="176" r="122" stroke-width="1" stroke-dasharray="45 10 5 10"/>',
      '<circle cx="858" cy="176" r="74" stroke-width="1.4"/>',
      '<path d="M648 176h420M858 24v304" stroke-width="1"/>',
      '<path d="M735 76A166 166 0 0 1 956 50" stroke="#0b0f0c" stroke-width="7" opacity=".86"/>',
      '<path d="M858 176 962 74" stroke-width="1.2" stroke-dasharray="4 5"/>',
      '</g>',
      '<rect x="950" y="62" width="16" height="16" fill="#f2ee00" stroke="#0b0f0c" stroke-width="1.5" transform="rotate(45 958 70)"/>',
      '<circle cx="736" cy="77" r="5" fill="#e7e6df" stroke="#0b0f0c" stroke-width="1.5"/>',
      '<g font-family="JetBrains Mono,monospace" font-size="8" letter-spacing="1.2" fill="#0b0f0c" opacity=".6">',
      '<text x="986" y="248" transform="rotate(90 986 248)">SECTOR 02 / ELEV. 042</text>',
      '<text x="62" y="36">P.L-02 / TOPOGRAPHIC WORK SHEET</text>',
      '<text x="830" y="404">NORTH ↑ / BUILD LOG</text>',
      '</g>',
      /* contour lines */
      '<path d="' + contour + '" fill="none" stroke="#0b0f0c" stroke-opacity=".24" stroke-width="1.3"/>',
      '<path d="' + contour + '" fill="none" stroke="#0b0f0c" stroke-opacity=".12" stroke-width="1.3" transform="translate(-15 12)"/>',
      '<path d="' + contour + '" fill="none" stroke="#0b0f0c" stroke-opacity=".1" stroke-width="1.1" transform="translate(18 -8)"/>',
      /* blue water ribbon and bridge marks under the lower row */
      '<path d="M0 522C150 494 248 540 410 516S680 538 824 510 964 500 1040 516V560H0Z" fill="url(#atlasWater)" opacity=".8"/>',
      '<path d="M26 530C158 508 252 548 410 526S674 548 826 520 958 514 1040 527M150 548C260 532 330 554 442 540S620 548 706 536" fill="none" stroke="#f4f1e8" stroke-width="2" opacity=".65"/>',
      '<g fill="#0b0f0c" opacity=".5">',
      '<path d="M74 480h20v6H74zM118 480h5v6h-5zM130 480h12v6h-12zM946 492h22v5h-22zM976 492h6v5h-6z"/>',
      '</g>',
      /* compass & scale */
      '<g transform="translate(994 96)">',
      '<circle r="24" fill="none" stroke="#0b0f0c" stroke-width="1.2"/><circle r="16" fill="none" stroke="#0b0f0c" stroke-width="1" stroke-dasharray="2 4"/>',
      '<path d="M0-22 7 3 0-3-7 3Z" fill="#0b0f0c"/><path d="M0 22V8M-22 0H-8M22 0H8" stroke="#0b0f0c" stroke-width="1.2"/>',
      '<text x="0" y="-28" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8" fill="#0b0f0c">N</text></g>',
      '<g transform="translate(34 508)">',
      '<path d="M0 0h112M0-4v8M28-3v6M56-3v6M84-3v6M112-5v10" stroke="#0b0f0c" stroke-width="1.3" fill="none"/>',
      '<text x="0" y="-10" font-family="JetBrains Mono,monospace" font-size="8" letter-spacing="1.2" fill="#0b0f0c" opacity=".65">0 — 10 — 20 — 30 — 40 UNITS</text></g>',
      '<text x="52" y="484" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700" letter-spacing="1.8" fill="#0b0f0c">START / 2024.09</text>',
      '<text x="408" y="236" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700" letter-spacing="1.8" fill="#0b0f0c">STILL BUILDING →</text>',
      /* route shadow, solid signal line, dotted centre */
      '<path d="' + route + '" fill="none" stroke="#0b0f0c" stroke-opacity=".2" stroke-width="11" stroke-linecap="round"/>',
      '<path d="' + route + '" fill="none" stroke="#f2ee00" stroke-width="4.6" stroke-linecap="round"/>',
      '<path d="' + route + '" fill="none" stroke="#0b0f0c" stroke-width="1.4" stroke-dasharray="2 8" stroke-linecap="round" opacity=".8"/>',
      /* end arrow */
      '<path d="M408 248 395 240l5 10z" fill="#0b0f0c"/>',
      /* floating annotations */
      '<g font-family="JetBrains Mono,monospace" font-size="8" fill="#0b0f0c" opacity=".58" letter-spacing=".8">',
      '<text x="66" y="70">A.01 — START AT A REGEX</text>',
      '<text x="930" y="462" text-anchor="end">WAVE 02 — TURN NORTH</text>',
      '<text x="414" y="176">WAVE 01 — SHIP SMALL TOOLS</text>',
      '</g>',
      '<path d="M62 78h44M924 446h-36" stroke="#0b0f0c" stroke-width="1" opacity=".4"/>'
    ].join('');
    svg.innerHTML = svgMarkup;
  }

  /* ---------- nodes & panel ---------- */

  var activeIndex = 0;
  var nodes = [];
  var svg, panel, prevBtn, nextBtn, progress, step, counter, scrollBox;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function buildNodes() {
    var host = document.getElementById('atlasNodes');
    if (!host) return;
    host.innerHTML = entries.map(function (e, i) {
      var cls = 'atlas-node ' + (e.isWork ? 'is-work' : 'is-archive');
      return '<button type="button" class="' + cls + '" data-atlas-index="' + i + '" data-atlas-id="' + esc(e.id) + '"' +
        ' style="left:' + (e.x / W * 100).toFixed(3) + '%;top:' + (e.y / H * 100).toFixed(3) + '%"' +
        ' aria-label="' + pad(i + 1) + ' / ' + esc(e.no) + ' ' + esc(e.title) + ' ' + esc(e.cn) + '">' +
        '<span class="node-pin" aria-hidden="true"><i></i></span>' +
        '<span class="node-num" aria-hidden="true">' + pad(i + 1) + '</span>' +
        '<span class="node-tag" aria-hidden="true">' + esc(e.title) + '</span>' +
        '</button>';
    }).join('');
    nodes = Array.prototype.slice.call(host.querySelectorAll('.atlas-node'));
  }

  function panelHtml(e, i) {
    var w = e.isWork ? e.item : null;
    var item = e.item;
    var kind = e.isWork ? 'SELECTED BUILD / 精选工点' : 'ARCHIVE NODE / 档案工点';
    var kicker = (w ? (w.category + ' // ' + w.lang) : ((e.mod ? e.mod.en : 'OPEN SOURCE') + ' // ' + item.lang));
    var body = e.isWork
      ? '<p class="atlas-brief">' + esc(w.brief) + '</p><ul class="atlas-points">' +
        w.bullets.slice(0, 2).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'
      : '<p class="atlas-brief">' + esc(item.line) + '</p>';
    var tags = (w ? w.stack.slice(0, 5) : [item.lang, e.mod ? e.mod.en : 'OPEN SOURCE', 'GITHUB PAGES']).map(function (t) {
      return '<span>' + esc(t) + '</span>';
    }).join('');
    var actions = [];
    if (e.isWork) actions.push('<button type="button" class="atlas-action atlas-action-main" data-atlas-open="' + esc(e.id) + '"><span>打开任务简报</span><i>↗</i></button>');
    if (item.repo) actions.push('<a class="atlas-action atlas-action-line" href="' + esc(item.repo) + '" target="_blank" rel="noopener"><span>' + (e.isWork ? '查看源码仓库' : '打开 GitHub 仓库') + '</span><i>↗</i></a>');
    if (w && w.live) actions.push('<a class="atlas-link-live" href="' + esc(w.live) + '" target="_blank" rel="noopener"><i></i> 在线体验 LIVE DEMO ↗</a>');
    return '<div class="atlas-panel-inner ' + (e.isWork ? 'is-work' : 'is-archive') + '">' +
      '<div class="atlas-panel-top"><span class="atlas-panel-no">' + esc(e.no) + '</span><span>' + kind + '</span><span class="atlas-panel-coord">' + pad(e.x) + ' / ' + pad(e.y) + '</span></div>' +
      '<p class="atlas-panel-kicker">' + esc(kicker) + '</p>' +
      '<h3>' + esc(e.isWork ? item.cn : item.cn || item.name) + '</h3>' +
      '<p class="atlas-panel-en">' + esc(e.title) + (e.isWork && item.cn ? '' : '') + ' <span>// REC ' + pad(i + 1) + ' OF ' + pad(entries.length) + '</span></p>' +
      '<p class="atlas-panel-line">' + esc(e.line) + '</p>' +
      body +
      '<div class="atlas-tags">' + tags + '</div>' +
      '<div class="atlas-actions">' + actions.join('') + '</div>' +
      '<div class="atlas-panel-foot"><span>' + (e.mod ? esc(e.mod.no + ' / ' + e.mod.name) : 'OPEN SOURCE') + '</span><span>FIELD RECORD / ' + esc(data.snapshot || '2026.12.26') + '</span></div>' +
      '</div>';
  }

  function select(index, focusNode) {
    if (!entries.length) return;
    index = (index + entries.length) % entries.length;
    activeIndex = index;
    var e = entries[index];
    nodes.forEach(function (node, i) {
      var on = i === index;
      node.classList.toggle('is-active', on);
      if (on) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    });
    if (panel) panel.innerHTML = panelHtml(e, index);
    if (progress) progress.textContent = pad(index + 1) + ' / ' + pad(entries.length);
    if (step) step.style.width = (((index + 1) / entries.length) * 100).toFixed(1) + '%';
    if (counter) counter.textContent = e.no;
    if (focusNode && nodes[index]) nodes[index].focus({ preventScroll: true });
    // keep the active node in view inside the horizontally scrollable map on small screens
    if (scrollBox && scrollBox.scrollWidth > scrollBox.clientWidth + 2) {
      var surface = document.getElementById('atlasSurface');
      if (surface) {
        var target = (e.x / W) * surface.clientWidth + scrollBox.getBoundingClientRect().left - scrollBox.getBoundingClientRect().left - scrollBox.clientWidth / 2 + scrollBox.scrollLeft;
        try { scrollBox.scrollTo({ left: Math.max(0, target), behavior: 'smooth' }); }
        catch (err) { scrollBox.scrollLeft = Math.max(0, target); }
      }
    }
  }

  function init() {
    svg = document.getElementById('atlasSvg');
    panel = document.getElementById('atlasDetail');
    prevBtn = document.getElementById('atlasPrev');
    nextBtn = document.getElementById('atlasNext');
    progress = document.getElementById('atlasProgress');
    step = document.getElementById('atlasStep');
    counter = document.getElementById('atlasCounter');
    scrollBox = document.getElementById('atlasScroll');
    if (!svg || !panel || !nodes.length && !document.getElementById('atlasNodes')) return;

    buildMap();
    buildNodes();
    if (!nodes.length) return;

    var host = document.getElementById('atlasNodes');
    host.addEventListener('click', function (event) {
      var btn = event.target.closest ? event.target.closest('[data-atlas-index]') : null;
      if (btn) select(Number(btn.getAttribute('data-atlas-index')), false);
    });
    host.addEventListener('keydown', function (event) {
      var btn = event.target.closest ? event.target.closest('[data-atlas-index]') : null;
      if (!btn) return;
      var i = Number(btn.getAttribute('data-atlas-index'));
      var next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % entries.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + entries.length) % entries.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = entries.length - 1;
      if (next !== null) {
        event.preventDefault();
        select(next, true);
      }
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { select(activeIndex - 1, false); });
    if (nextBtn) nextBtn.addEventListener('click', function () { select(activeIndex + 1, false); });

    // Mouse drag-to-pan for the horizontally scrollable map. Touch uses native pan-x.
    var drag = null;
    var suppressAtlasClick = false;
    if (scrollBox) {
      scrollBox.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'touch' || event.button !== 0) return;
        if (scrollBox.scrollWidth <= scrollBox.clientWidth + 2) return;
        drag = { id: event.pointerId, x: event.clientX, left: scrollBox.scrollLeft, moved: false };
      });
      scrollBox.addEventListener('pointermove', function (event) {
        if (!drag || drag.id !== event.pointerId) return;
        var dx = event.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 5) return;
        if (!drag.moved) {
          drag.moved = true;
          scrollBox.classList.add('is-dragging');
          try { scrollBox.setPointerCapture(event.pointerId); } catch (err) {}
        }
        scrollBox.scrollLeft = drag.left - dx;
      });
      function endDrag(event) {
        if (!drag || drag.id !== event.pointerId) return;
        var moved = drag.moved;
        drag = null;
        scrollBox.classList.remove('is-dragging');
        if (moved) {
          suppressAtlasClick = true;
          setTimeout(function () { suppressAtlasClick = false; }, 0);
        }
      }
      scrollBox.addEventListener('pointerup', endDrag);
      scrollBox.addEventListener('pointercancel', endDrag);
      scrollBox.addEventListener('click', function (event) {
        if (!suppressAtlasClick) return;
        event.preventDefault();
        event.stopPropagation();
      }, true);
    }

    panel.addEventListener('click', function (event) {
      var opener = event.target.closest ? event.target.closest('[data-atlas-open]') : null;
      if (!opener) return;
      var id = opener.getAttribute('data-atlas-open');
      var card = document.querySelector('.work-card[data-work="' + id + '"]');
      if (card) card.click();
    });

    select(0, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
