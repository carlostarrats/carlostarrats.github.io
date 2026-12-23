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
      // a button that is about to be disabled can't keep focus: hand it to close
      var lostFocus = (document.activeElement === prev && i === 0) || (document.activeElement === next && i === items.length - 1);
      prev.disabled = i === 0;
      next.disabled = i === items.length - 1;
      if (lostFocus) closeBtn.focus();
    }

    function open(i) {
      opener = document.activeElement;
      show(i);
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      // The box fades in from visibility:hidden, and a hidden button can't
      // take focus yet: retry for a few frames until the close button has it.
      var tries = 0;
      (function focusClose() {
        closeBtn.focus();
        if (document.activeElement !== closeBtn && index >= 0 && ++tries < 30) requestAnimationFrame(focusClose);
      })();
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
      // Keep Tab inside the open viewer (prev, close, next).
      if (e.key === 'Tab') {
        var stops = [prev, closeBtn, next].filter(function (b) { return !b.disabled; });
        var at = stops.indexOf(document.activeElement);
        e.preventDefault();
        if (at < 0) { closeBtn.focus(); return; }
        stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
        return;
      }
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

// TL;DR cat (desktop, styles in project.css): a small hand-drawn cat asleep
// on the top right edge of the TL;DR box.
(function () {
  var box = document.querySelector('.pp-tldr');
  if (!box) return;
  var wrap = document.createElement('div');
  wrap.className = 'pp-cat';
  wrap.setAttribute('aria-hidden', 'true');
  // Ground (the box's edge) is y = 140. A big tilted head on tucked paws,
  // the furry back rising behind it, the haunch curled round, and the tail
  // hanging down over the edge of the box.
  var P = 'class="cat-paper"', I = 'class="cat-ink"', T = 'class="cat-ink cat-thin"';
  wrap.innerHTML =
    '<svg viewBox="0 45 220 127">' +
      '<defs><filter id="pp-cat-hand" x="-10%" y="-10%" width="120%" height="120%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11"/>' +
        '<feDisplacementMap in="SourceGraphic" scale="1.6"/>' +
      '</filter>' +
      // the open eye's shape, so the pupil never leaves it
      '<clipPath id="pp-cat-eye"><path d="M48 105 C51 99.6 59 99 63.4 103.8 C58.4 108 52 107.4 48 105 Z"/></clipPath>' +
      '</defs>' +
      '<g class="cat-zs">' +
      '<g transform="translate(48 60)"><path class="cat-z" style="animation-delay:0s" d="M0 0 L7 0 L0 7 L7 7"/></g>' +
      '<g transform="translate(48 60)"><path class="cat-z" style="animation-delay:-2s" d="M0 0 L7 0 L0 7 L7 7"/></g>' +
      '<g transform="translate(48 60)"><path class="cat-z" style="animation-delay:-4s" d="M0 0 L7 0 L0 7 L7 7"/></g>' +
      '</g>' +
      '<g filter="url(#pp-cat-hand)">' +
        // tail first, so it hangs out from behind the body
        '<g class="cat-tail">' +
          '<path ' + P + ' d="M199 126 C200 146 191 160 171 166 C156 170.5 137 170.5 129 166.5 C124.5 164 126.5 157.8 133 157.6 C144 157.8 155 157.4 162 155.4 C175 151.6 183 143 184 132 Z"/>' +
          '<path ' + I + ' d="M199 126 C200 146 191 160 171 166 C156 170.5 137 170.5 129 166.5 C124.5 164 126.5 157.8 133 157.6 C144 157.8 155 157.4 162 155.4 C175 151.6 183 143 184.5 134"/>' +
        '</g>' +
        // body: the furry back rising behind the head and rounding down
        '<g class="cat-body">' +
          '<path ' + P + ' d="M95 80 C110 72 125 69.5 140 73.5 C165 80 190 95 198 118 C201 128 200 136 197 140 L70 140 Z"/>' +
          '<path ' + I + ' d="M104 76.5 C112 72.5 120 70.6 127 71 L125.4 68 L134.5 72.2 C146 74.4 156 79 164 84 L162.4 80.6 L170.6 88 C178 94 185 101.5 191 109.5 L189.4 105.4 C196 115.5 200.4 126 199.4 133.5 C199 136.6 198.4 138.8 197.6 140"/>' +
          // haunch curling round to the back paw
          '<path ' + I + ' d="M156 101.5 C143.5 103.5 136.6 113.5 137.6 124 C138.2 130 142 134 147.4 135.4"/>' +
          '<path ' + P + ' d="M134.6 140 C133 136.6 137.4 134.6 144.6 134.6 C152 134.6 158.6 136.6 160.4 140 Z"/>' +
          '<path ' + I + ' d="M134.8 139.8 C133 136.6 137.4 134.6 144.6 134.6 C152 134.6 158.6 136.6 160.4 139.8"/>' +
          '<path ' + T + ' d="M141.4 136.6 C140.6 137.8 140.6 139 141 140 M146.6 136.4 C145.8 137.6 145.8 138.8 146.2 140"/>' +
          '<path ' + I + ' d="M160 139.8 L186 139.8"/>' +
        '</g>' +
        // head, tilted, ears and face
        '<g class="cat-head">' +
          '<g class="cat-ear">' +
            '<path ' + P + ' d="M80 70 L99 52 L105 80 Z"/>' +
            '<path ' + I + ' d="M82 68.4 C88 62 94 56 99 52 C101 59 102.6 67 104 76"/>' +
            '<path ' + T + ' d="M92.4 63.6 L97.2 59.6 L98.4 69.4"/>' +
          '</g>' +
          '<path ' + P + ' d="M32 95 C29 105 31 116 38 122 C46 130 60 132 76 130 C92 128 104 122 108 110 C111 100 109 88 103 76 L82 68 C72 67 58 70 47 75 L23 70 Z"/>' +
          '<path ' + I + ' d="M32.6 96.4 C29.6 88 26 78 23 70 C31 71 39 73 47 75.6 C58 70.4 71 67.4 82 68.4"/>' +
          '<path ' + I + ' d="M104 76 C110.4 88 111 100 108 110 C104 122 92 128 76 130 C60 132 46 130 38 122 C31 116 29.6 106 32.6 96.4"/>' +
          '<path ' + T + ' d="M30.4 83 L28.6 76.4 L37 79.6"/>' +
          // closed eyes: one flat, one tilted with the head
          '<path class="cat-ink cat-eye-shut" d="M48 105 C52 107.4 58.4 108 63.4 106.6"/>' +
          // ...the flat one opens when the cursor is over the box and
          // its pupil follows the cursor
          '<g class="cat-eye-open">' +
            '<path ' + P + ' d="M48 105 C51 99.6 59 99 63.4 103.8 C58.4 108 52 107.4 48 105 Z"/>' +
            '<g clip-path="url(#pp-cat-eye)"><ellipse class="cat-pupil" cx="55.8" cy="104" rx="2.3" ry="2.9" fill="#151515"/></g>' +
            '<path ' + I + ' d="M48 105 C51 99.6 59 99 63.4 103.8 C58.4 108 52 107.4 48 105"/>' +
          '</g>' +
          '<path ' + I + ' d="M80.6 102.4 C85 100 88.6 96.6 90.6 92.6"/>' +
          // nose low on the face
          '<path ' + T + ' d="M72.6 116.4 L80.6 114.6 L77.8 121 Z" fill="#151515"/>' +
          // whiskers, the right ones running across the body
          '<path class="cat-ink cat-hair" d="M89 118 L114 111 M91 121.6 L115.4 118.4 M92 125 L113 126 M58 124 L36 128 M60 126.6 L40 134.4"/>' +
          // chest line down to the paws
          '<path ' + T + ' d="M93 127 C99 130 104 134 106.6 140"/>' +
        '</g>' +
        // front paws tucked under the chin
        '<path ' + P + ' d="M45 140 C42.6 135 47.6 130.6 56 130.8 C62.6 131 67 134.6 66.6 140 Z"/>' +
        '<path ' + I + ' d="M45.2 139.8 C42.6 135 47.6 130.6 56 130.8 C62.6 131 67 134.6 66.6 139.8"/>' +
        '<path ' + P + ' d="M68.6 140 C66.6 136 71 133 79.6 133 C88.6 133 96 135 99.6 140 Z"/>' +
        '<path ' + I + ' d="M68.8 139.8 C66.6 136 71 133 79.6 133 C88.6 133 96 135 99.6 139.8"/>' +
        '<path ' + T + ' d="M74.4 135.4 C73.6 136.8 73.6 138.4 74.2 139.8 M79.6 135 C78.8 136.4 78.8 138.2 79.4 139.8"/>' +
      '</g>' +
    '</svg>';
  // Grass along the edge on both sides of the cat: short hand-drawn blades in
  // little tufts, thinning out, shortening and fading to nothing toward the
  // ends. Up to 150px each side; the right side stops short of the box's end.
  // Fixed seed, so it's the same tufts on every load.
  var H = 16;
  function grass(left, right) {
    var seed = 7, W = left + right, blades = [];
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var x = 4; x < W - 4; x += 4 + rnd() * 4) {
      // 0 at the cat, 1 at the ends. On the right the fade starts past the
      // cat's body (about 50px), so the grass stays full beside it.
      var d = x < left ? (left - x) / left : Math.max(0, x - left - 50) / Math.max(1, right - 50);
      var f = 1 - Math.pow(Math.min(d, 1), 1.4);
      if (rnd() > 0.25 + f * 0.75) continue;      // fewer tufts further out
      if (x > left - 36 && x < left - 4) continue;  // clear just under the face, at the front paws
      var n = 1 + Math.floor(rnd() * (f > 0.5 ? 3 : 2));
      for (var k = 0; k < n; k++) {
        var bx = x + (k - (n - 1) / 2) * 1.8;
        var h = (3.5 + rnd() * 6.5) * (0.3 + 0.7 * f);
        var lean = (k - (n - 1) / 2) * 1.6 + (rnd() - 0.5) * 2.4;
        blades.push('<path d="M' + bx.toFixed(1) + ' ' + H + ' Q' + (bx + lean * 0.25).toFixed(1) + ' ' + (H - h * 0.6).toFixed(1) +
                    ' ' + (bx + lean).toFixed(1) + ' ' + (H - h).toFixed(1) + '" stroke-opacity="' + f.toFixed(2) + '"/>');
      }
    }
    return '<svg class="pp-grass" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + W + 'px;margin-left:' + (-left) + 'px">' +
      '<defs><filter id="pp-grass-hand" x="-5%" y="-30%" width="110%" height="160%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="2"/>' +
        '<feDisplacementMap in="SourceGraphic" scale="1"/></filter></defs>' +
      '<g filter="url(#pp-grass-hand)">' + blades.join('') + '</g></svg>';
  }
  var lastRight = 0;
  function layGrass() {
    var b = box.getBoundingClientRect(), c = wrap.getBoundingClientRect();
    if (!c.width) return;                          // hidden (phones)
    var right = Math.round(Math.max(40, Math.min(150, b.right - (c.left + c.width / 2) - 6)));
    if (right === lastRight) return;
    lastRight = right;
    [].forEach.call(wrap.querySelectorAll('.pp-grass'), function (el) { el.remove(); });
    wrap.insertAdjacentHTML('afterbegin', grass(150, right));
    // two blades in front of the cat, in the gap between its front and back paws
    wrap.insertAdjacentHTML('beforeend',
      '<svg class="pp-grass pp-grass--front" viewBox="0 0 20 ' + H + '" style="width:20px;margin-left:-6px">' +
        '<g filter="url(#pp-grass-hand)">' +
          '<path d="M8 16 Q8.3 13.4 7.4 11.6"/><path d="M11.2 16 Q11.4 13.2 12.6 11.2"/>' +
        '</g></svg>');
  }
  var resizeT;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(layGrass, 150); });
  box.appendChild(wrap);
  layGrass();

  // Wakes (one eye) while a mouse is over the box and watches the cursor;
  // dozes off again a moment after it leaves.
  var svg = wrap.querySelector('svg'), pupil = wrap.querySelector('.cat-pupil'), sleepT;
  function look(e) {
    var r = svg.getBoundingClientRect(), s = r.width / 220;
    var dx = e.clientX - (r.left + 55.8 * s), dy = e.clientY - (r.top + (104 - 45) * s);
    var d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 120);
    pupil.style.transform = 'translate(' + (dx / d * k * 3.6).toFixed(2) + 'px,' +
      Math.max(-1.4, Math.min(1.8, dy / d * k * 1.8)).toFixed(2) + 'px)';
  }
  box.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(sleepT);
    look(e);
    wrap.classList.add('is-awake');
  });
  box.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') look(e); });
  box.addEventListener('pointerleave', function (e) {
    if (e.pointerType !== 'mouse') return;
    sleepT = setTimeout(function () {
      wrap.classList.remove('is-awake');
      pupil.style.transform = '';
    }, 500);
  });
}());

/* Present mode: loads present.css and present.js on project pages. */
(function () {
  if (!document.querySelector('.pp-main article')) return;
  var base = (document.currentScript && document.currentScript.src) || '';
  var root = base ? base.replace(/project\.js.*$/, '') : '../';
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = root + 'present.css?v=20261222';
  document.head.appendChild(css);
  var js = document.createElement('script');
  js.src = root + 'present.js?v=20261222';
  js.defer = true;
  document.body.appendChild(js);
}());
