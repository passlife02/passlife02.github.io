/* v18 — contact/footer de-duplication. Icons and clickable channels stay; repeated QR wall and duplicate footer grid are removed. */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function tidy() {
    /* The right-hand channel list already opens WeChat / QQ QR dialogs and links. */
    $$('.v17-qrs').forEach(function (node) { node.remove(); });
    /* Footer channel links duplicate the contact directory; keep only index + colophon there. */
    $$('.v17-foot-connect').forEach(function (node) { node.remove(); });
    document.documentElement.classList.add('v18-ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tidy, { once: true });
  else tidy();
})();
