/*!
 * v9.0 — FIELD FRAME
 * 把三幕原画关进 4:3 画框，框下控制台同步幕名；点“全幅查看”才打开完整原画。
 * 依赖 stage.js（window.__odStage 与 hero[data-plate]）；无网络请求。
 */
(function () {
  'use strict';
  var hero = document.querySelector('.hero.od-frame');
  if (!hero) return;
  var ACTS = {
    keyvisual: {
      no: 'ACT 01 / 03', title: '决战前夜', sub: 'THE DEVIL OF THE RHINE', ghost: 'KEY VISUAL', kanji: '决战',
      src: 'assets/img/gen/keyvisual.webp',
      alt: '原创同人主视觉：决战前夜，银发军官立于燃烧的哥特式都城前'
    },
    maddog: {
      no: 'ACT 02 / 03', title: '狂犬检录', sub: 'MAD DOG PROTOCOL', ghost: 'MAD DOG', kanji: '狂犬',
      src: 'assets/img/gen/mad-dog-boot.webp',
      alt: '原创同人主视觉：狂犬检录，银发军官在火红的天空下放声狂笑'
    },
    krieg: {
      no: 'ACT 03 / 03', title: '兵棋推演', sub: 'KRIEGSSPIEL / FIELD NOTES', ghost: 'KRIEGSSPIEL', kanji: '兵棋',
      src: 'assets/img/gen/field-desk.webp',
      alt: '原创同人主视觉：兵棋推演，烛光下的星盘、军帽与作战地图'
    }
  };
  var actNo = document.getElementById('odActNo');
  var barTitle = document.getElementById('odBarTitle');
  var barSub = document.getElementById('odBarSub');
  var dialog = document.getElementById('odLightbox');
  var zoom = document.getElementById('odZoom');
  var lightImg = document.getElementById('odLightImg');
  var lightTitle = document.getElementById('odLightTitle');
  var lightSub = document.getElementById('odLightSub');
  var closeBtn = document.getElementById('odLbClose');

  function currentId() {
    var id = hero.dataset.plate || 'keyvisual';
    return ACTS[id] ? id : 'keyvisual';
  }
  function sync(openDlg) {
    var id = currentId(), d = ACTS[id];
    if (actNo) actNo.textContent = d.no;
    if (barTitle) barTitle.textContent = d.title;
    if (barSub) barSub.textContent = d.sub;
    if (lightImg) { lightImg.src = d.src; lightImg.alt = d.alt; }
    if (lightTitle) lightTitle.textContent = d.title;
    if (lightSub) lightSub.textContent = d.sub;
    hero.dataset.act = id;
  }
  function openViewer() {
    if (!dialog || !lightImg) return;
    sync();
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('lightbox-open');
    if (closeBtn) closeBtn.focus();
  }
  function closeViewer() {
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.documentElement.classList.remove('lightbox-open');
    if (zoom) zoom.focus();
  }

  sync();
  // stage.js owns switching (click / arrow keys / API); mirror every change outside the frame.
  if ('MutationObserver' in window) {
    new MutationObserver(function () { sync(); }).observe(hero, { attributes: true, attributeFilter: ['data-plate'] });
  }
  if (zoom) zoom.addEventListener('click', openViewer);
  if (closeBtn) closeBtn.addEventListener('click', closeViewer);
  if (dialog) {
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeViewer(); });
    dialog.addEventListener('close', function () { document.documentElement.classList.remove('lightbox-open'); });
    dialog.addEventListener('cancel', function () { document.documentElement.classList.remove('lightbox-open'); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dialog && dialog.open) { e.preventDefault(); closeViewer(); }
  });

  window.__odFrame = {
    sync: sync,
    open: openViewer,
    close: closeViewer,
    current: currentId,
    acts: ACTS
  };
})();
