/*
  Lightbox: links that point to an image open it in a popup on the same page.
  Without JavaScript (or without <dialog> support) the links still open the image as before.
  Close: × button, Esc, a click outside the image, swipe down, or the browser/phone Back button.
  Images in the same <section> form a set: arrows, ← →, or swipe left/right move between them.
*/
(function () {
  'use strict';
  var IMG = /\.(avif|gif|jpe?g|png|webp)([?#].*)?$/i;
  var links = Array.prototype.filter.call(document.querySelectorAll('a[href]'), function (a) {
    return IMG.test(a.getAttribute('href')) && a.querySelector('img');
  });
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Close">×</button>' +
    '<p class="lightbox-count" aria-live="polite"></p>' +
    '<figure class="lightbox-figure"><img class="lightbox-img" alt=""><figcaption class="lightbox-caption"></figcaption></figure>' +
    '<button type="button" class="lightbox-prev" aria-label="Previous image">←</button>' +
    '<button type="button" class="lightbox-next" aria-label="Next image">→</button>';
  document.body.appendChild(dialog);

  var figure = dialog.querySelector('.lightbox-figure');
  var img = dialog.querySelector('.lightbox-img');
  var caption = dialog.querySelector('.lightbox-caption');
  var count = dialog.querySelector('.lightbox-count');
  var prev = dialog.querySelector('.lightbox-prev');
  var next = dialog.querySelector('.lightbox-next');
  var set = [], index = 0, opener = null, pushed = false;

  function section(a) { return a.closest('section') || document.body; }

  function text(el) {
    return el ? el.textContent.replace(/⤢/g, '').replace(/\s+/g, ' ').trim() : '';
  }

  function show(n) {
    index = (n + set.length) % set.length;
    var a = set[index], thumb = a.querySelector('img'), fig = a.closest('figure');
    img.src = a.href;
    img.alt = thumb.getAttribute('alt') || '';
    caption.textContent = '';
    var title = text(a.querySelector('.screen-title'));
    var note = text(fig && fig.querySelector('figcaption'));
    if (title) {
      var strong = document.createElement('strong');
      strong.textContent = title;
      caption.appendChild(strong);
      if (note) caption.appendChild(document.createTextNode(' — '));
    }
    if (note) caption.appendChild(document.createTextNode(note));
    caption.hidden = !title && !note;
    var many = set.length > 1;
    prev.hidden = next.hidden = count.hidden = !many;
    count.textContent = many ? (index + 1) + ' / ' + set.length : '';
    if (many) [index - 1, index + 1].forEach(function (k) {
      (new Image()).src = set[(k + set.length) % set.length].href;   // preload neighbours
    });
  }

  function open(a) {
    set = links.filter(function (l) { return section(l) === section(a); });
    opener = a;
    show(set.indexOf(a));
    dialog.showModal();
    document.documentElement.classList.add('lb-open');
    try { history.pushState({ lightbox: true }, ''); pushed = true; } catch (e) { pushed = false; }
  }

  function close() {
    if (!dialog.open) return;
    if (pushed) {
      pushed = false;
      history.back();   // the popstate handler closes the dialog
      setTimeout(function () { if (dialog.open) dialog.close(); }, 400);
    } else {
      dialog.close();
    }
  }

  links.forEach(function (a) {
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(a);
    });
  });

  window.addEventListener('popstate', function () {
    if (dialog.open) { pushed = false; dialog.close(); }
  });

  dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });   // Esc
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-open');
    img.removeAttribute('src');
    if (opener) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog || e.target === figure) close();
  });
  dialog.querySelector('.lightbox-close').addEventListener('click', close);
  prev.addEventListener('click', function () { show(index - 1); });
  next.addEventListener('click', function () { show(index + 1); });
  dialog.addEventListener('keydown', function (e) {
    if (set.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  var x0 = null, y0 = null;
  dialog.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  dialog.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && set.length > 1) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 80 && dy > Math.abs(dx)) close();
  });
})();
