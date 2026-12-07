/* Designing with AI: small moments tied to the copy.
   [data-play="rain"]    little line-drawn robots fall briefly
   [data-play="glitch"]  the section's paragraph scrambles through glyphs, then settles
   [data-play="snap"]    a suggestion card, like the screenshot-a-show-listing
                         example in the text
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

  document.querySelectorAll('[data-play]').forEach(function (el) {
    var kind = el.getAttribute('data-play');
    if (kind === 'rain') on(el, rain);
    if (kind === 'glitch') on(el, glitch);
    if (kind === 'snap') on(el, snap, snapStop);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') snapStop(); });
}());
