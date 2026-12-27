/* v17 — platform icons, QR wall and footer connect grid.
   No external requests: all marks below are inline SVG, used at small UI-icon size. */
(function () {
  'use strict';
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  var ICONS = {
    gh: '<path d="M12 .7C5.6.7.4 5.9.4 12.3c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11.2 11.2 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6a11.6 11.6 0 0 0 7.9-10.9C23.6 5.9 18.4.7 12 .7Z"/>',
    wx: '<path d="M9.3 3.8C4.9 3.8 1.3 6.8 1.3 10.5c0 2.1 1.2 3.9 3.1 5.2l-.8 2.5 2.9-1.5c.9.3 1.8.4 2.8.4.5 0 1 0 1.5-.1-.3-.7-.5-1.4-.5-2.2 0-3.3 3-6 6.8-6 .4 0 .9 0 1.3.1-.8-2.8-3.9-5.1-7.7-5.1Zm-2.7 5.1a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm5.3 0a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm5.4 1.8c-3.2 0-5.8 2.2-5.8 5s2.6 5 5.8 5c.8 0 1.6-.1 2.3-.4l2.2 1.1-.6-1.9c1.2-1 2-2.4 2-4 0-2.7-2.6-4.8-5.9-4.8Zm-1.9 4.1a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm3.8 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/>',
    qq: '<path d="M12 2.2c-3.1 0-5.5 2.5-5.5 6.1v2.4c-1.8 2.1-2.7 4.7-1.6 7.3.4 1 .8 1.8 1.5 2.3.5.4 1.2.2 1.5-.4l.5-1c1.1.4 2.3.6 3.6.6s2.5-.2 3.6-.6l.5 1c.3.6 1 .8 1.5.4.7-.5 1.1-1.3 1.5-2.3 1.1-2.6.2-5.2-1.6-7.3V8.3c0-3.6-2.4-6.1-5.5-6.1Zm-2 8.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm-2 1.2c.9 0 1.7.7 1.7 1.6 0 .9-1.7 2.5-1.7 2.5s-1.7-1.6-1.7-2.5c0-.9.8-1.6 1.7-1.6Z"/>',
    dy: '<path d="M16.2 2.8c.4 2.7 2.2 4.4 4.6 4.7v3.1a7.5 7.5 0 0 1-4.5-1.5v6.3c0 3.8-2.8 6.5-6.5 6.5-3.2 0-5.8-2.2-5.8-5.3 0-3.2 2.8-5.5 6.3-5.1v3.2c-1.8-.4-3.2.4-3.2 2 0 1.2 1 2.1 2.4 2.1 1.6 0 2.7-1.1 2.7-3V2.8h4Z"/>',
    bl: '<path fill-rule="evenodd" d="M6.8 8.3h10.4c2.6 0 4.6 2 4.6 4.5v3.8c0 2.5-2 4.5-4.6 4.5H6.8c-2.6 0-4.6-2-4.6-4.5v-3.8c0-2.5 2-4.5 4.6-4.5Zm2.1-6 2.3 3.8h1.6l2.3-3.8 1.3 1.2-1.4 2.6H18v2H6v-1.9h3.7l-1.4-2.6 1.3-1.3ZM8.1 12c-1.3 0-2.3 1-2.3 2.3s1 2.3 2.3 2.3 2.3-1 2.3-2.3S9.4 12 8.1 12Zm7.8 0c-1.3 0-2.3 1-2.3 2.3s1 2.3 2.3 2.3 2.3-1 2.3-2.3-1-2.3-2.3-2.3Z"/>',
    web: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 9h-3.1a15.5 15.5 0 0 0-1.3-5.8A8 8 0 0 1 18.9 11ZM12 4.2c.9 1.2 1.9 3.6 2.1 6.8h-4.2c.2-3.2 1.2-5.6 2.1-6.8ZM8.5 5.2A15.5 15.5 0 0 0 7.2 11H5.1a8 8 0 0 1 3.4-5.8ZM5.1 13h2.1a15.5 15.5 0 0 0 1.3 5.8A8 8 0 0 1 5.1 13ZM12 19.8c-.9-1.2-1.9-3.6-2.1-6.8h4.2c-.2 3.2-1.2 5.6-2.1 6.8Zm3.5-1A15.5 15.5 0 0 0 16.8 13h2.1a8 8 0 0 1-3.4 5.8Z"/>'
  };
  function svg(name, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }
  function wireQr(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-qr]'); if (!b) return;
      var src = document.querySelector('#channelTiles [data-qr="' + b.dataset.qr + '"]');
      if (src) src.click();
    });
  }

  /* Contact channel rows: replace two-letter text stubs with real vector marks. */
  var codeToIcon = { wx: 'wx', qq: 'qq', dy: 'dy', bl: 'bl', www: 'web' };
  $$('#channelTiles .chan').each ? null : $$('#channelTiles .chan').forEach(function (row) {
    var code = $('.chan-code', row); if (!code) return;
    var key = codeToIcon[String(code.textContent || '').trim().toLowerCase()];
    if (key) { code.innerHTML = svg(key); code.classList.add('is-icon'); }
  });

  /* GitHub mark on the direct-channel card. */
  var handle = $('.contact-lead .cl-handle');
  if (handle && !$('.v17-gh', handle)) handle.insertAdjacentHTML('afterbegin', svg('gh', 'v17-gh'));

  /* Fill the empty left column with two live QR shortcuts (same modal as the rows). */
  var lead = $('.contact-lead'), copy = $('.copy-btn', lead || doc);
  if (lead && copy && !$('.v17-qrs', lead)) {
    var bank = doc.createElement('div'); bank.className = 'v17-qrs'; bank.setAttribute('aria-label', '扫码添加微信或 QQ');
    bank.innerHTML =
      '<button type="button" data-qr="wechat" aria-label="打开微信二维码"><img src="assets/img/wechat-qr.png" width="98" height="98" alt="微信二维码"><span class="v17-info">' + svg('wx') + '<b>微信</b><span>扫码添加</span></span></button>' +
      '<button type="button" data-qr="qq" aria-label="打开 QQ 二维码"><img src="assets/img/qq-qr.png" width="98" height="98" alt="QQ 二维码"><span class="v17-info">' + svg('qq') + '<b>QQ</b><span>扫码添加</span></span></button>';
    wireQr(bank);
    lead.insertBefore(bank, copy);
  }

  /* Footer: remove the standalone picture via CSS and put a working icon directory in that space. */
  var grid = $('.v14-foot-grid'), spec = $('.v14-foot-spec', grid || doc);
  if (grid && !$('.v17-foot-connect', grid)) {
    var box = doc.createElement('div'); box.className = 'v17-foot-connect'; box.setAttribute('aria-label', '社交平台快捷入口');
    box.innerHTML =
      '<a href="https://github.com/passlife02" target="_blank" rel="noopener">' + svg('gh') + '<span>GitHub</span></a>' +
      '<button type="button" data-qr="wechat" aria-label="打开微信二维码">' + svg('wx') + '<span>微信</span></button>' +
      '<button type="button" data-qr="qq" aria-label="打开 QQ 二维码">' + svg('qq') + '<span>QQ</span></button>' +
      '<a href="https://space.bilibili.com/411035677" target="_blank" rel="noopener">' + svg('bl') + '<span>哔哩哔哩</span></a>' +
      '<a href="https://www.douyin.com/search/37465852161?type=user" target="_blank" rel="noopener">' + svg('dy') + '<span>抖音</span></a>' +
      '<a href="https://passlife02.github.io/">' + svg('web') + '<span>本站</span></a>';
    wireQr(box);
    grid.insertBefore(box, spec || grid.lastElementChild);
  }
})();
