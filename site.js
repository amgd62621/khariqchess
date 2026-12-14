/* شطرنج الخارق: offline support, install button, static board diagrams */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
    });
  }

  // Install button(s): Android/desktop Chrome use the browser prompt; iPhone gets a short how-to.
  var deferred = null, btns = [].slice.call(document.querySelectorAll('#bInstall,[data-install]'));
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  function show(v) { btns.forEach(function (b) { b.hidden = !v; }); }
  if (ios && !standalone) show(true);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; show(true); });
  window.addEventListener('appinstalled', function () { show(false); });
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; show(false); }); return; }
      var tip = document.querySelector('.iostip');
      if (tip) { tip.remove(); return; }
      tip = document.createElement('div'); tip.className = 'iostip'; tip.setAttribute('role', 'status');
      tip.innerHTML = '<button type="button">إغلاق</button>' + (ios
        ? 'على آيفون: افتح الموقع في Safari، واضغط زر المشاركة، ثم اختر «إضافة إلى الشاشة الرئيسية».'
        : 'افتح قائمة المتصفح واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».');
      tip.querySelector('button').onclick = function () { tip.remove(); };
      document.body.appendChild(tip);
    });
  });

  // Static diagrams: <div class="sboard" data-pos="8 rows of 8, rank 8 first" data-nexus="1" data-seal="E4:b">
  var NUM = { G: 1, S: 2, O: 3, P: 4, T: 5, C: 6 };
  [].slice.call(document.querySelectorAll('.sboard[data-pos]')).forEach(function (el) {
    var rows = el.getAttribute('data-pos').trim().split(/\s+/), nx = el.hasAttribute('data-nexus');
    var seal = (el.getAttribute('data-seal') || '').split(':'), h = '', files = 'ABCDEFGH';
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var rank = 8 - r, sq = files[f] + rank, ch = rows[r][f], cls = (rank - 1 + f) % 2 === 0 ? 'd' : '';
      if (nx && (sq === 'D4' || sq === 'E4' || sq === 'D5' || sq === 'E5')) cls += ' nx';
      var inner = '';
      if (seal[0] === sq) inner += '<svg class="sl" viewBox="0 0 100 100" style="--sf:' + (seal[1] === 'b' ? '#2a2c33' : '#f6f1e6') + ';--hot:#c3321d"><use href="#seal"/></svg>';
      if (ch !== '.') {
        var up = ch.toUpperCase();
        inner += '<svg class="pc ' + (ch === up ? 'b' : 'w') + '" viewBox="0 0 100 100"><use href="#p' + NUM[up] + '"/></svg>';
      }
      h += '<i class="' + cls + '">' + inner + '</i>';
    }
    el.innerHTML = h;
  });
})();
