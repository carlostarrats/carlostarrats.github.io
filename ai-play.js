/* Designing with AI: small moments tied to the copy.
   [data-play="rain"]    little line-drawn robots fall briefly
   [data-play="glitch"]  the section's paragraph scrambles through glyphs, then settles
   [data-play="snap"]    a suggestion card, like the screenshot-a-show-listing
                         example in the text
   [data-play="notes"]   music notes float up in bubbles, pop, and drop off the page
   .ai-slider            the word "slider" is the thumb of a working slider
   [data-taste]          "Taste is personal" names: hover or focus previews a
                         piece of their work on a hand-drawn cloud; click or
                         tap pins it; Escape or a click elsewhere closes it
   Hover, focus or tap. Reduced motion skips the rain and the glitch. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function on(el, start, stop) {
    el.addEventListener('mouseenter', start);
    el.addEventListener('focus', start);
    el.addEventListener('click', function (e) { e.preventDefault(); start(e); });
    if (stop) {
      el.addEventListener('mouseleave', stop);
      el.addEventListener('blur', stop);
    }
  }

  /* 1. Robot rain */
  var raining = false;
  function rain() {
    if (raining || reduce) return;
    raining = true;
    var layer = document.createElement('div');
    layer.className = 'play-rain';
    layer.setAttribute('aria-hidden', 'true');
    // the same line-drawn robot as the button, on its blue circle's color
    var robot = (document.querySelector('.play-emoji--robot .play-icon') || {}).outerHTML || '';
    for (var i = 0; i < 40; i++) {
      var s = document.createElement('span');
      s.innerHTML = robot;
      var size = 24 + Math.random() * 28;
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.width = s.style.height = size + 'px';
      s.style.animationDuration = (1.2 + Math.random() * 1) + 's';
      s.style.animationDelay = (Math.random() * 0.6) + 's';
      s.style.setProperty('--spin', (Math.random() * 90 - 45) + 'deg');
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); raining = false; }, 3000);
  }

  /* 2. Glitch: letters flicker through other glyphs and settle back, a few at a time. */
  var GLYPHS = 'ABCDEFGHJKLMNPRSTUVXYZabcdefghkmnprsuvxz0123456789#%&*+=/<>';
  var glitching = false;
  function glitch(e) {
    if (glitching || reduce) return;
    var trigger = e && e.currentTarget ? e.currentTarget : document.querySelector('[data-play="glitch"]');
    var target = trigger.closest('section').querySelector('.about-lede');
    if (!target) return;
    glitching = true;
    var walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push({ node: n, text: n.nodeValue });
    var start = performance.now();
    var DURATION = 600;
    target.setAttribute('aria-busy', 'true');
    (function frame(now) {
      var t = (now - start) / DURATION;
      if (t >= 1) {
        nodes.forEach(function (it) { it.node.nodeValue = it.text; });
        target.removeAttribute('aria-busy');
        glitching = false;
        return;
      }
      // the share of scrambled letters rises fast, then falls back to none
      var amount = t < 0.25 ? t / 0.25 * 0.45 : 0.45 * (1 - (t - 0.25) / 0.75);
      nodes.forEach(function (it) {
        var out = '';
        for (var i = 0; i < it.text.length; i++) {
          var c = it.text[i];
          out += (c !== ' ' && Math.random() < amount) ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : c;
        }
        it.node.nodeValue = out;
      });
      requestAnimationFrame(frame);
    })(start);
  }

  /* 3. Screenshot -> suggestion */
  var card = null;
  var hideTimer = null;
  function snap(e) {
    var el = e && e.currentTarget ? e.currentTarget : document.querySelector('[data-play="snap"]');
    clearTimeout(hideTimer);
    if (card) return;
    card = document.createElement('span');
    card.className = 'play-card';
    card.setAttribute('role', 'status');
    card.innerHTML = '<span class="play-card__title">Looks like a show on Saturday.</span>' +
      '<span class="play-card__actions"><span>Buy 2 tickets</span><span>Invite friends</span></span>';
    // The card lives on the page, not inside the emoji: the emoji grows and
    // tilts on hover (and stays hovered after a tap on phones), which would
    // stretch the card past the screen edge. Center it over the emoji and keep
    // it 16px inside the screen.
    document.body.appendChild(card);
    var r = el.getBoundingClientRect();
    var edge = 16;
    var vw = document.documentElement.clientWidth;
    var w = card.offsetWidth;
    var left = Math.min(Math.max(r.left + r.width / 2 - w / 2, edge), vw - edge - w);
    card.style.left = Math.round(left + window.scrollX) + 'px';
    card.style.top = Math.round(r.top + window.scrollY - card.offsetHeight - 12) + 'px';
    requestAnimationFrame(function () { card && card.classList.add('is-in'); });
  }
  function snapStop() {
    hideTimer = setTimeout(function () {
      if (!card) return;
      var c = card;
      card = null;
      c.classList.remove('is-in');
      setTimeout(function () { c.remove(); }, 250);
    }, 600);
  }

  /* 4. Taste names: a piece of their work on a cloud */
  var TASTE = {
    scher: { src: 'images/ai/taste/paula.jpg', w: 560, h: 741,
      alt: 'Paula Scher’s poster for The Public Theater’s 1995–96 season: wood type in black and red on yellow around a cut-out dancer',
      cap: 'Paula Scher, The Public Theater, 1995–96 season' },
    pushpin: { src: 'images/ai/taste/pushpin.jpg', w: 532, h: 760,
      alt: 'Seymour Chwast’s End Bad Breath, a 1967 anti–Vietnam War poster: a green-faced Uncle Sam with bombers in his open mouth, on blue and white rays',
      cap: 'Seymour Chwast, End Bad Breath, 1967' },
    carson: { src: 'images/ai/taste/carson.jpg', w: 560, h: 669,
      alt: 'David Carson’s cover for the first issue of Ray Gun: red letters, typewriter band names and two cut-up faces on scratched yellow paint',
      cap: 'David Carson, Ray Gun no. 1, November 1992' }
  };

  // A scalloped cloud around a w x h box: points walk the box clockwise,
  // and each pair is joined by an arc that bulges outward.
  function cloudPath(w, h) {
    var inset = 16, step = 46;
    var x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
    var pts = [];
    function edge(ax, ay, bx, by) {
      var len = Math.hypot(bx - ax, by - ay);
      var n = Math.max(2, Math.round(len / step));
      for (var i = 0; i < n; i++) pts.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]);
    }
    edge(x0, y0, x1, y0); edge(x1, y0, x1, y1); edge(x1, y1, x0, y1); edge(x0, y1, x0, y0);
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i <= pts.length; i++) {
      var a = pts[i - 1], b = pts[i % pts.length];
      var r = Math.hypot(b[0] - a[0], b[1] - a[1]) * (0.56 + ((i * 37) % 10) / 100);
      d += ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    return d + ' Z';
  }

  var taste = null; // { el, card, pinned }
  var tasteTimer = null;

  function tasteClose(returnFocus) {
    clearTimeout(tasteTimer);
    if (!taste) return;
    var t = taste;
    taste = null;
    t.el.setAttribute('aria-expanded', 'false');
    t.card.classList.remove('is-in');
    setTimeout(function () { t.card.remove(); }, reduce ? 0 : 300);
    if (returnFocus) t.el.focus();
  }

  function tasteOpen(el, pin) {
    clearTimeout(tasteTimer);
    if (taste && taste.el === el) { if (pin) taste.pinned = true; return; }
    tasteClose(false);
    var data = TASTE[el.getAttribute('data-taste')];
    if (!data) return;
    var card = document.createElement('div');
    card.className = 'taste-card';
    card.id = 'taste-card';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', el.textContent + ', an example of their work');
    card.style.setProperty('--taste', getComputedStyle(el).color);
    card.style.setProperty('--tilt', (Math.random() * 4 - 2).toFixed(1) + 'deg');
    card.innerHTML =
      '<svg class="taste-card__cloud" aria-hidden="true"><g filter="url(#play-hand)"><path d=""/></g></svg>' +
      '<img class="taste-card__img" alt="" width="' + data.w + '" height="' + data.h + '">' +
      '<span class="taste-card__cap"></span>';
    var img = card.querySelector('img');
    img.src = data.src;
    img.alt = data.alt;
    var cap = card.querySelector('.taste-card__cap');
    cap.textContent = data.cap;
    card.addEventListener('mouseenter', function () { clearTimeout(tasteTimer); });
    card.addEventListener('mouseleave', function () { if (taste && !taste.pinned) tasteTimer = setTimeout(function () { tasteClose(false); }, 200); });
    document.body.appendChild(card);

    // Size the cloud to the card, then place the card under the name
    // (or above it when there's no room), 16px inside the screen.
    var w = card.offsetWidth, h = card.offsetHeight;
    var svg = card.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.querySelector('path').setAttribute('d', cloudPath(w, h));
    var r = el.getBoundingClientRect();
    var vw = document.documentElement.clientWidth, vh = window.innerHeight, edge = 16, gap = 8;
    var left = Math.min(Math.max(r.left + r.width / 2 - w / 2, edge), vw - edge - w);
    var below = r.bottom + gap + h <= vh - edge || r.top - gap - h < edge;
    var top = below ? r.bottom + gap : r.top - gap - h;
    card.style.left = Math.round(left + window.scrollX) + 'px';
    card.style.top = Math.round(top + window.scrollY) + 'px';
    card.style.setProperty('--origin', Math.round(r.left + r.width / 2 - left) + 'px ' + (below ? '0' : '100%'));

    el.setAttribute('aria-expanded', 'true');
    el.setAttribute('aria-controls', 'taste-card');
    taste = { el: el, card: card, pinned: !!pin };
    requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('is-in'); }); });
  }

  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('[data-taste]').forEach(function (el) {
    el.addEventListener('mouseenter', function () { if (canHover.matches) tasteOpen(el, false); });
    el.addEventListener('mouseleave', function () {
      if (taste && taste.el === el && !taste.pinned) tasteTimer = setTimeout(function () { tasteClose(false); }, 200);
    });
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (taste && taste.el === el && taste.pinned) tasteClose(false);
      else tasteOpen(el, true);
    });
  });
  document.addEventListener('click', function (e) {
    if (taste && taste.pinned && !taste.card.contains(e.target)) tasteClose(false);
  });
  window.addEventListener('resize', function () { tasteClose(false); });

  /* 5. Notes: tuning out the hype. Music notes float up from the
     headphones in bubbles, the bubbles pop, and the notes drop down the
     page and out of sight. */
  var NOTE_SHAPES = [
    // eighth note
    '<ellipse class="pi-dot" cx="11" cy="19" rx="2.8" ry="2.1" transform="rotate(-20 11 19)"/><path class="pi-ink" d="M13.5 18.4 L13.5 7 C15.4 7.8 17 8.8 17.4 11.4"/>',
    // two beamed notes
    '<ellipse class="pi-dot" cx="8.6" cy="19.4" rx="2.5" ry="1.9" transform="rotate(-20 8.6 19.4)"/><ellipse class="pi-dot" cx="17" cy="17.6" rx="2.5" ry="1.9" transform="rotate(-20 17 17.6)"/><path class="pi-ink" d="M10.9 18.8 L10.9 8.6 L19.3 6.8 L19.3 17 M10.9 11 L19.3 9.2"/>',
    // quarter note
    '<ellipse class="pi-dot" cx="12" cy="19" rx="2.8" ry="2.1" transform="rotate(-20 12 19)"/><path class="pi-ink" d="M14.5 18.4 L14.5 6.4"/>'
  ];
  var BUBBLE_TINTS = ['#FFDCC2', '#CDE4FF', '#C6EED3', '#FFEA8A', '#E5DCF6'];
  var playing = false;
  function notes(e) {
    if (playing || reduce) return;
    var btn = e && e.currentTarget ? e.currentTarget : document.querySelector('[data-play="notes"]');
    playing = true;
    var r = btn.getBoundingClientRect();
    var ox = r.left + r.width / 2 + window.scrollX, oy = r.top + window.scrollY;
    var count = 7, done = 0;
    for (var i = 0; i < count; i++) (function (i) {
      var b = document.createElement('div');
      b.className = 'play-bubble';
      b.setAttribute('aria-hidden', 'true');
      var size = 34 + Math.random() * 14;
      b.style.width = b.style.height = size + 'px';
      b.style.left = (ox - size / 2) + 'px';
      b.style.top = (oy - size / 2) + 'px';
      b.innerHTML = '<svg class="play-bubble__ring" viewBox="0 0 40 40"><g filter="url(#play-hand)"><circle cx="20" cy="20" r="18" fill="' + BUBBLE_TINTS[i % BUBBLE_TINTS.length] + '"/></g></svg>' +
        '<svg class="play-bubble__note" viewBox="0 0 24 24"><g filter="url(#play-hand)">' + NOTE_SHAPES[i % NOTE_SHAPES.length] + '</g></svg>';
      document.body.appendChild(b);
      var ring = b.querySelector('.play-bubble__ring');
      var note = b.querySelector('.play-bubble__note');
      // float up and out in a little fan
      var dx = (i - (count - 1) / 2) * 34 + (Math.random() * 20 - 10);
      var dy = -(70 + Math.random() * 90);
      var delay = i * 90;
      var rise = b.animate([
        { transform: 'translate(0,0) scale(0.3)', opacity: 0 },
        { transform: 'translate(' + dx * 0.5 + 'px,' + dy * 0.6 + 'px) scale(1)', opacity: 1, offset: 0.4 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 1 }
      ], { duration: 700 + Math.random() * 300, delay: delay, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' });
      rise.onfinish = function () {
        // pop
        ring.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.45)', opacity: 0 }],
          { duration: 160, easing: 'ease-out', fill: 'forwards' });
        // then the note drops down the page and out of view
        var fallTo = window.innerHeight + window.scrollY - (oy + dy) + 60;
        var spin = (Math.random() * 160 - 80);
        var fall = b.animate([
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(0)' },
          { transform: 'translate(' + (dx + Math.random() * 40 - 20) + 'px,' + (dy + fallTo) + 'px) rotate(' + spin + 'deg)' }
        ], { duration: 900 + Math.random() * 400, delay: 60, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' });
        fall.onfinish = function () {
          b.remove();
          if (++done === count) playing = false;
        };
      };
    })(i);
  }

  /* 6. Slider: "slider" is the thumb. */
  document.querySelectorAll('.ai-slider').forEach(function (sl) {
    var thumb = sl.querySelector('.ai-slider__thumb');
    var val = +sl.getAttribute('aria-valuenow') || 0;
    sl.addEventListener('selectstart', function (e) { e.preventDefault(); });
    function set(v) {
      val = Math.max(0, Math.min(100, Math.round(v)));
      var w = sl.clientWidth, tw = thumb.offsetWidth;
      thumb.style.left = (tw / 2 + (w - tw) * val / 100) + 'px';
      sl.setAttribute('aria-valuenow', val);
      sl.setAttribute('aria-valuetext', val < 50 ? 'Closer to established: AI makes more of the small calls' : 'Closer to brand new: I make more of the small calls');
    }
    function fromPointer(e) {
      var r = sl.getBoundingClientRect(), tw = thumb.offsetWidth;
      set((e.clientX - r.left - tw / 2) / (r.width - tw) * 100);
    }
    sl.addEventListener('pointerdown', function (e) {
      e.preventDefault(); // no text selection while dragging
      sl.setPointerCapture(e.pointerId);
      sl.classList.add('is-dragging');
      fromPointer(e);
    });
    sl.addEventListener('pointermove', function (e) { if (sl.classList.contains('is-dragging')) fromPointer(e); });
    function end() { sl.classList.remove('is-dragging'); }
    sl.addEventListener('pointerup', end);
    sl.addEventListener('pointercancel', end);
    sl.addEventListener('keydown', function (e) {
      var k = e.key, step = e.shiftKey ? 25 : 5;
      if (k === 'ArrowRight' || k === 'ArrowUp') set(val + step);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') set(val - step);
      else if (k === 'Home') set(0);
      else if (k === 'End') set(100);
      else return;
      e.preventDefault();
    });
    window.addEventListener('resize', function () { set(val); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { set(val); });
    set(val);
  });

  document.querySelectorAll('[data-play]').forEach(function (el) {
    var kind = el.getAttribute('data-play');
    if (kind === 'rain') on(el, rain);
    if (kind === 'glitch') on(el, glitch);
    if (kind === 'snap') on(el, snap, snapStop);
    if (kind === 'notes') on(el, notes);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    snapStop();
    if (taste) tasteClose(taste.card.contains(document.activeElement));
  });
}());
