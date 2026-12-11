// Designing with AI banner (homepage, desktop only): every few seconds, letters
// from words all through the banner sentence fall out, drop down the page and
// disappear behind the AdaptiveShop video. Little robots fly in from the edges
// of the browser with new letters, set them back, and fly off either side. Now
// and then one goes in crooked and the robot taps it straight.
// Screen readers get the plain sentence; the animated letters are aria-hidden.
// Off on phones, touch screens and reduced motion.
(function () {
  var banner = document.querySelector('.ai-banner');
  var text = banner && banner.querySelector('.ai-banner__text');
  var card = document.querySelector('.work--adaptiveshop .work__media');
  if (!banner || !text || !card || !banner.animate) return;

  var desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 800px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!desktop.matches || reduce.matches) return;

  // Wrap every word in a no-wrap span and every letter in its own span, keeping
  // the muted part inside its muted span so colors stay as they are.
  var sentence = text.textContent.replace(/\s+/g, ' ').trim();
  var words = [];
  var walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (node) {
    var frag = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
      var w = document.createElement('span');
      w.className = 'ai-fall__word';
      var chars = [];
      Array.prototype.forEach.call(part, function (ch) {
        var s = document.createElement('span');
        s.className = 'ai-fall__ch';
        s.textContent = ch;
        w.appendChild(s);
        if (/[A-Za-z]/.test(ch)) chars.push(s);
      });
      if (chars.length) words.push(chars);
      frag.appendChild(w);
    });
    node.parentNode.replaceChild(frag, node);
  });

  var shown = document.createElement('span');
  shown.className = 'ai-fall__letters';
  shown.setAttribute('aria-hidden', 'true');
  while (text.firstChild) shown.appendChild(text.firstChild);
  var sr = document.createElement('span');
  sr.className = 'ai-fall__sr';
  sr.textContent = sentence;
  text.appendChild(sr);
  text.appendChild(shown);

  // Two page-wide layers: falling letters sit under the AdaptiveShop video
  // (so they drop behind it); robots fly over everything.
  function layer(cls) {
    var el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  }
  var fallLayer = layer('ai-fall-layer');
  var botLayer = layer('ai-bot-layer');
  document.body.classList.add('ai-fall-on');

  // The layers count toward scrollHeight themselves, so clear them before
  // measuring; otherwise they keep the page as tall as it was before the
  // window narrowed and leave a gap under the footer.
  function sizeLayers() {
    fallLayer.style.height = botLayer.style.height = '0px';
    var h = document.documentElement.scrollHeight + 'px';
    fallLayer.style.height = h;
    botLayer.style.height = h;
  }
  var sizeQueued = 0;
  window.addEventListener('resize', function () {
    if (sizeQueued) return;
    sizeQueued = requestAnimationFrame(function () { sizeQueued = 0; sizeLayers(); });
  });

  var ROBOT =
    '<svg class="ai-bot__svg" viewBox="0 0 24 24" aria-hidden="true">' +
      '<line x1="12" y1="1.6" x2="12" y2="5" stroke="#151515" stroke-width="1.2"/>' +
      '<circle class="ai-bot__light" cx="12" cy="1.8" r="1.5"/>' +
      '<path d="M5 12a7 7 0 0 1 14 0z" fill="#FFFFFF" stroke="#151515" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<rect x="7.5" y="8.2" width="9" height="2.6" rx="1.3" fill="#FFFFFF" stroke="#151515" stroke-width="1"/>' +
      '<circle cx="10" cy="9.5" r="0.75" fill="#151515"/>' +
      '<circle cx="14" cy="9.5" r="0.75" fill="#151515"/>' +
      '<rect x="6.5" y="12.6" width="11" height="6.4" rx="3.2" fill="#FFFFFF" stroke="#151515" stroke-width="1.2"/>' +
      '<line x1="9" y1="15.8" x2="15" y2="15.8" stroke="#151515" stroke-width="1" stroke-linecap="round"/>' +
      '<path d="M6.8 15.5 L3.6 19.6 M17.2 15.5 L20.4 19.6" stroke="#151515" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path class="ai-bot__jet" d="M10.4 19.4 L12 23.2 L13.6 19.4z" fill="#FFFFFF" stroke="#151515" stroke-width="1" stroke-linejoin="round"/>' +
    '</svg>';

  var BOT_W = 28;      // rendered robot width (px)
  var HOLD = 18;       // carried letter's top, measured from the robot's top

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function done(anim) { return anim.finished.catch(function () {}); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function at(x, y, r) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg)'; }

  // Page coordinates (layers are absolutely positioned on the document).
  function box(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
  }

  // One letter from each of `n` different words, never the ones still in use.
  var busy = new Set();
  function pick(n) {
    var pool = words.slice().sort(function () { return Math.random() - 0.5; });
    var out = [];
    for (var i = 0; i < pool.length && out.length < n; i++) {
      var free = pool[i].filter(function (s) { return !busy.has(s); });
      if (free.length) out.push(free[Math.floor(Math.random() * free.length)]);
    }
    return out;
  }

  function copyType(from, to) {
    var cs = getComputedStyle(from);
    to.style.color = cs.color;
    to.style.fontWeight = cs.fontWeight;
    to.style.fontSize = cs.fontSize;
    to.style.lineHeight = cs.lineHeight;
    to.style.letterSpacing = cs.letterSpacing;
  }

  async function fall(slot) {
    var p = box(slot);
    var g = document.createElement('span');
    g.className = 'ai-fall__ghost';
    g.textContent = slot.textContent;
    copyType(slot, g);
    g.style.left = p.x + 'px';
    g.style.top = p.y + 'px';
    fallLayer.appendChild(g);
    slot.classList.add('is-gone');

    // Wobble loose, then drop past the "Selected work" label and behind the video.
    await done(g.animate([
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-12deg)' },
      { transform: 'rotate(9deg)' }, { transform: 'rotate(0deg)' }
    ], { duration: 420, easing: 'ease-in-out' }));
    var drop = box(card).y + 160 - p.y;
    var drift = rand(-30, 30);
    var spin = (Math.random() < 0.5 ? -1 : 1) * rand(60, 200);
    await done(g.animate([
      { transform: at(0, 0, 0) },
      { transform: at(drift, drop, spin) }
    ], { duration: 1000 + drop * 0.6, easing: 'cubic-bezier(0.5, 0, 0.95, 0.55)', fill: 'forwards' }));
    g.remove();
  }

  async function repair(slot) {
    var p = box(slot);
    var vw = document.documentElement.clientWidth;
    var fromLeft = Math.random() < 0.5;
    var exitLeft = Math.random() < 0.5;

    var bot = document.createElement('span');
    bot.className = 'ai-bot';
    bot.innerHTML = ROBOT + '<span class="ai-bot__ch">' + slot.textContent + '</span>';
    var carried = bot.querySelector('.ai-bot__ch');
    copyType(slot, carried);
    carried.style.left = (BOT_W - p.w) / 2 + 'px';
    carried.style.top = HOLD + 'px';
    botLayer.appendChild(bot);

    var endX = p.x + p.w / 2 - BOT_W / 2;
    var endY = p.y - HOLD;
    var startX = fromLeft ? window.scrollX - BOT_W - 10 : window.scrollX + vw + 10;
    var startY = endY - rand(40, 110);
    var lean = fromLeft ? 12 : -12;
    var dist = Math.hypot(endX - startX, endY - startY);

    // In from the edge of the browser, in a gentle arc down to the gap.
    await done(bot.animate([
      { transform: at(startX, startY, lean) },
      { offset: 0.75, transform: at(endX - lean * 1.5, endY - 14, lean * 0.6) },
      { transform: at(endX, endY - 4, 0) }
    ], { duration: Math.min(2200, 600 + dist * 1.6), easing: 'ease-out', fill: 'forwards' }));

    var crooked = Math.random() < 0.3;
    var tilt = crooked ? (Math.random() < 0.5 ? -14 : 14) : 0;
    await done(bot.animate([{ transform: at(endX, endY - 4) }, { transform: at(endX, endY) }],
      { duration: 260, easing: 'ease-in-out', fill: 'forwards' }));
    if (crooked) {
      await done(carried.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(' + tilt + 'deg)' }],
        { duration: 140, fill: 'forwards' }));
    }

    // Hand the letter to the sentence and back off.
    carried.style.visibility = 'hidden';
    slot.style.transform = tilt ? 'rotate(' + tilt + 'deg)' : '';
    slot.classList.remove('is-gone');
    var upY = endY - 12;
    await done(bot.animate([{ transform: at(endX, endY) }, { transform: at(endX, upY) }],
      { duration: 240, easing: 'ease-out', fill: 'forwards' }));

    if (crooked) {
      await done(bot.animate([
        { transform: at(endX, upY, 0) }, { transform: at(endX, upY, -12) },
        { transform: at(endX, upY, 10) }, { transform: at(endX, upY, 0) }
      ], { duration: 520, easing: 'ease-in-out', fill: 'forwards' }));
      await done(bot.animate([
        { transform: at(endX, upY) }, { offset: 0.5, transform: at(endX, endY - 1) }, { transform: at(endX, upY) }
      ], { duration: 300, easing: 'ease-in-out', fill: 'forwards' }));
      slot.animate([{ transform: 'rotate(' + tilt + 'deg)' }, { transform: 'rotate(0deg)' }],
        { duration: 220, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
      slot.style.transform = '';
      await wait(260);
    }

    // Off to either edge of the browser, climbing a little.
    var exitX = exitLeft ? window.scrollX - BOT_W - 10 : window.scrollX + vw + 10;
    var exitLean = exitLeft ? -12 : 12;
    var out = Math.abs(exitX - endX);
    await done(bot.animate([
      { transform: at(endX, upY, 0) },
      { offset: 0.25, transform: at(endX + (exitLeft ? -10 : 10), upY - 8, exitLean) },
      { transform: at(exitX, upY - rand(50, 120), exitLean) }
    ], { duration: Math.min(2000, 500 + out * 1.3), easing: 'ease-in', fill: 'forwards' }));
    bot.remove();
  }

  async function one(slot, delay) {
    busy.add(slot);
    await wait(delay);
    await fall(slot);
    await wait(rand(150, 600));
    await repair(slot);
    busy.delete(slot);
  }

  // Each round drops two or three letters from different words, a beat apart.
  async function round() {
    sizeLayers();
    var slots = pick(Math.random() < 0.5 ? 2 : 3);
    await Promise.all(slots.map(function (s, i) { return one(s, i * rand(300, 700)); }));
  }

  var visible = false;
  var running = false;
  async function loop() {
    if (running) return;
    running = true;
    await wait(500);
    while (visible && !document.hidden && desktop.matches && !reduce.matches) {
      await round();
      await wait(2000);
    }
    running = false;
  }

  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) loop();
  }, { threshold: 0.5 }).observe(banner);

  document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) loop(); });
})();
