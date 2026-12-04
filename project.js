// Project pages v3: lightbox for every .pp-img (zoom, prev/next, keys),
// and inline videos that play near the viewport and pause offscreen.
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.pp-img'));
  var box = document.getElementById('project-lightbox');
  if (box && items.length) {
    var img = document.getElementById('project-lightbox-img');
    var vid = document.getElementById('project-lightbox-video');
    var prev = document.getElementById('lightbox-prev');
    var next = document.getElementById('lightbox-next');
    var closeBtn = box.querySelector('.project-lightbox__close');
    var index = -1;
    var opener = null;

    function show(i) {
      if (i < 0 || i >= items.length) return;
      index = i;
      var el = items[i];
      vid.pause();
      if (el.tagName === 'VIDEO') {
        var source = el.querySelector('source');
        vid.src = source ? source.src : el.currentSrc || el.src;
        vid.style.display = 'block';
        img.style.display = 'none';
        vid.play().catch(function () {});
      } else {
        img.src = el.currentSrc || el.src;
        img.alt = el.alt || '';
        img.style.display = '';
        vid.style.display = 'none';
      }
      prev.disabled = i === 0;
      next.disabled = i === items.length - 1;
    }

    function open(i) {
      opener = document.activeElement;
      show(i);
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      vid.pause();
      index = -1;
      if (opener && opener.focus) opener.focus();
    }

    items.forEach(function (el, i) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Enlarge: ' + (el.getAttribute('alt') || el.getAttribute('aria-label') || 'image'));
      el.addEventListener('click', function () { open(i); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    prev.addEventListener('click', function (e) { e.stopPropagation(); show(index - 1); });
    next.addEventListener('click', function (e) { e.stopPropagation(); show(index + 1); });
    closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.classList.contains('project-lightbox__content')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (index < 0) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  // Inline videos (muted loop playsinline preload="metadata", no autoplay).
  var videos = document.querySelectorAll('video.pp-autoplay');
  if (!videos.length) return;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var p = entry.target.play();
        if (p !== undefined) p.catch(function () {});
      } else {
        entry.target.pause();
      }
    });
  }, { rootMargin: '200px 0px', threshold: 0.01 });
  videos.forEach(function (v) { io.observe(v); });
})();
