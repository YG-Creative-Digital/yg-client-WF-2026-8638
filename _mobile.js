// WYRFRAME MOBILE — the shared compact-layout runtime.
//
// The intake's desktop Mobile preview, the client's draft iframe and the
// generated site all run this exact source. CSS owns the visual design; this
// runtime normalises inline template styles that cannot be selected reliably
// with attribute-string selectors. It is reversible so resizing back to a
// desktop container restores the untouched authored layout.
(function (global) {
  'use strict';

  var BREAKPOINT = 699;

  function apply(root) {
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll('*').forEach(function (el) {
      if (el.dataset.mobOrig === undefined) el.dataset.mobOrig = el.getAttribute('style') || '';
    });

    root.querySelectorAll('[style]').forEach(function (el) {
      var s = el.style;
      var gtc = s.gridTemplateColumns;
      if (gtc && gtc !== '1fr' && gtc !== 'none') {
        s.gridTemplateColumns = '1fr';
        s.gap = Math.min(parseInt(s.gap, 10) || 14, 14) + 'px';
      }
      if (s.gridAutoRows && s.gridAutoRows !== 'auto') s.gridAutoRows = 'auto';
      if (s.gridColumn && s.gridColumn !== 'auto') s.gridColumn = 'auto';
      if (s.gridRow && s.gridRow !== 'auto') s.gridRow = 'auto';
      s.overflowX = 'hidden';
      s.wordBreak = 'break-word';
      if (s.whiteSpace === 'nowrap') s.whiteSpace = 'normal';
      if (s.display === 'flex' && s.flexWrap !== 'wrap') s.flexWrap = 'wrap';

      var pv = parseFloat(s.paddingTop) || parseFloat(s.padding) || 0;
      var ph = parseFloat(s.paddingLeft) || parseFloat(s.padding) || 0;
      if (pv > 40 || ph > 24) s.padding = Math.min(pv || 40, 40) + 'px 20px';

      if (s.fontSize) {
        if (el.dataset.mobFs === undefined) el.dataset.mobFs = s.fontSize;
        var origFs = el.dataset.mobFs;
        var fs = parseFloat(origFs);
        if (!isNaN(fs)) {
          if (fs >= 64) s.fontSize = '34px';
          else if (fs >= 48) s.fontSize = '28px';
          else if (fs >= 40) s.fontSize = '24px';
          else if (fs >= 34) s.fontSize = '22px';
          else if (fs >= 28) s.fontSize = '20px';
          else if (fs >= 22) s.fontSize = '17px';
          else if (fs >= 19) s.fontSize = '16px';
        } else if (origFs.indexOf('clamp') >= 0) s.fontSize = '36px';
      }

      var mh = parseFloat(s.minHeight);
      if (mh > 280) s.minHeight = '';
      var ar = s.aspectRatio;
      if (ar) {
        var parts = ar.split('/').map(Number);
        if (parts[1] && parts[0] && parts[1] > parts[0]) s.aspectRatio = '4/3';
        if (parts[0] && parts[1] && parts[0] / parts[1] > 2.5) s.aspectRatio = '16/9';
      }
      var height = parseFloat(s.height);
      if (height > 300 && s.height !== '100%' && !s.height.endsWith('%')) s.height = 'auto';
      var maxWidth = parseFloat(s.maxWidth);
      if (maxWidth > 360) s.maxWidth = '100%';
    });

    root.querySelectorAll('.wf-display-xl').forEach(function (el) {
      el.style.fontSize = '34px'; el.style.lineHeight = '1.05'; el.style.letterSpacing = '-.02em';
    });
    root.querySelectorAll('.wf-display-lg').forEach(function (el) {
      el.style.fontSize = '26px'; el.style.lineHeight = '1.1'; el.style.letterSpacing = '-.015em';
    });
    root.querySelectorAll('.wf-display-md').forEach(function (el) {
      el.style.fontSize = '21px'; el.style.lineHeight = '1.15';
    });
    root.querySelectorAll('.wf-marquee').forEach(function (el) { el.style.animationDuration = '48s'; });
    root.querySelectorAll('.wf-vsidebar').forEach(function (el) { el.style.display = 'none'; });
    root.querySelectorAll('.wf-vlayout').forEach(function (el) { el.style.display = 'block'; });
    root.querySelectorAll('.wf-vcontent').forEach(function (el) { el.style.minWidth = '0'; el.style.width = '100%'; });

    root.querySelectorAll('nav').forEach(function (nav) {
      nav.style.cssText += ';display:flex!important;flex-direction:row!important;justify-content:space-between!important;align-items:center!important;flex-wrap:nowrap!important;overflow:hidden!important;padding:10px 16px!important;';
      Array.from(nav.children).forEach(function (child, i, children) {
        var tag = child.tagName.toLowerCase();
        var isFirst = i === 0;
        var isLast = i === children.length - 1;
        if (!isFirst && !isLast) { child.style.display = 'none'; return; }
        if (isFirst) child.style.cssText += ';flex:1!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;word-break:normal!important;';
        if (isLast) {
          child.style.cssText += ';flex-shrink:0!important;white-space:nowrap!important;word-break:normal!important;';
          var btn = child.querySelector('button') || (tag === 'button' ? child : null);
          if (btn) btn.style.cssText += ';font-size:12px!important;padding:8px 14px!important;white-space:nowrap!important;';
        }
        child.style.wordBreak = 'normal';
        child.style.overflowWrap = 'normal';
      });
      nav.querySelectorAll(':scope > div > span, :scope > div > a').forEach(function (link) {
        var parent = link.parentElement;
        if (!parent.querySelector('button') && parent.parentElement === nav) parent.style.display = 'none';
      });
    });
  }

  function restore(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-mob-orig]').forEach(function (el) {
      var orig = el.dataset.mobOrig;
      var curColor = el.style.color;
      if (orig) el.setAttribute('style', orig); else el.removeAttribute('style');
      var origColor = el.style.color;
      if (curColor !== origColor) el.style.color = curColor;
      delete el.dataset.mobOrig;
      delete el.dataset.mobFs;
    });
  }

  function mount(root, options) {
    if (!root) return function () {};
    options = options || {};
    var breakpoint = options.breakpoint == null ? BREAKPOINT : options.breakpoint;
    var compact = null;
    var sync = function () {
      var width = root.getBoundingClientRect().width || global.innerWidth;
      var next = width <= breakpoint;
      if (next === compact) return;
      compact = next;
      root.classList.toggle('wf-mobile', compact);
      if (compact) apply(root); else restore(root);
      root.dispatchEvent(new CustomEvent('wyrframe:mobilechange', { detail: { compact: compact, width: width } }));
    };
    var observer = global.ResizeObserver ? new ResizeObserver(sync) : null;
    if (observer) observer.observe(root);
    global.addEventListener('resize', sync, { passive: true });
    sync();
    return function () {
      if (observer) observer.disconnect();
      global.removeEventListener('resize', sync);
      restore(root);
      root.classList.remove('wf-mobile');
    };
  }

  var API = { BREAKPOINT: BREAKPOINT, apply: apply, restore: restore, mount: mount };
  global.WyrframeMobile = API;

  var start = function () {
    var page = document.querySelector('.yg-page');
    if (page) API.mount(page);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
