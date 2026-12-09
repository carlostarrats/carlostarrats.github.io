// About page doodling (desktop only, styles in page.css, `.draw-on`).
// The cursor is a pencil; press and drag anywhere that isn't a link, button,
// scroller or the nav to draw. Near those (NEAR_LINK / NEAR_SCROLLER px) the
// cursor goes back to normal and a press doesn't draw. The pen starts black.
// Every press to draw raises a small watercolor tray, drawn in ink, at the
// bottom center of the window (40px above the bottom), and the paint pops
// into its oval pans one by one; click a pan to pick that color. It waits a
// few seconds after you let go (or after you pick), then goes away; the next
// press brings it back.
// The pen runs dry after INK_MS: the line thins out and stops until you let
// go and press again.
// The ink is painted on canvas tiles laid on the page itself, so it scrolls
// with the page. When the window narrows and the text rewraps, the drawing
// bends with it: across, every point keeps its share of the text column's
// width; down, it keeps its place between the nearest block edges above and
// below it (tops and bottoms of headings, paragraphs, rows, photos...), so a
// paragraph that grows a line stretches the ink over it. Gone on reload.
(function () {
  if (!window.matchMedia) return;
  var desktop = window.matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine)');
  var root = document.documentElement;

  // Places where the pointer keeps its normal job.
  var SKIP =
    'a, button, input, select, textarea, label, summary, [role="button"], [tabindex], ' +
    '.top-bar, .library__scroll, .work-history__viewport, .github-activity__scroll, ' +
    '.ask-overlay, .ask-trigger, .contact-float, .play-rain, .draw-palette';
  // ...and the buffer kept around them.
  var LINKS = 'main a, main button, main [role="button"], main input, main select, main textarea, main summary, footer a';
  var SCROLLERS = '.library__scroll, .work-history__viewport, .github-activity__scroll';
  var NEAR_LINK = 20;
  var NEAR_SCROLLER = 28;
  // Blocks whose top and bottom edges the drawing follows down the page.
  var MARKS =
    'main h1, main h2, main p, .about-photos, .about-records, .about-row, ' +
    '.work-history__viewport, .library__scroll, .github-activity__scroll, footer';

  // The paint pans, left to right: name, color, pan center in the tray's
  // 238 x 60 box. The cakes are tall ovals, like a watercolor tray's.
  var COLORS = [
    ['Black',  '#1B1B1B', 24, 35],
    ['Purple', '#7B3FE0', 52, 35],
    ['Blue',   '#2563EB', 80, 35],
    ['Green',  '#16A34A', 108, 35],
    ['Yellow', '#F5B800', 136, 35],
    ['Orange', '#FB7A12', 164, 35],
    ['Red',    '#E5262B', 192, 35]
  ];
  // The tray, built from layered shapes with light and shadow (no outlines):
  // the hang tag behind it, the tray, its recessed floor with the empty brush
  // groove, and a sunken pan under each color.
  function trayArt() {
    var pans = COLORS.map(function () { return '<span class="draw-palette__pan"></span>'; }).join('');
    return '<div class="draw-palette__tag" aria-hidden="true"><span class="draw-palette__hole"></span></div>' +
      '<div class="draw-palette__case" aria-hidden="true">' +
        '<div class="draw-palette__floor"><span class="draw-palette__slot"></span></div>' +
      '</div>' + pans;
  }
  var WAIT_MS = 3500;       // how long the palette waits after you let go
  var LEAVE_MS = 1500;      // ...and after the mouse leaves it
  var PICKED_MS = 700;      // beat between a pick and the palette tucking away
  var INK_MS = 12000;   // how long one press can draw
  var FADE_MS = 2000;   // the last stretch, where the line thins out
  var WIDTH = 8;        // brush width at an easy pace
  var STEP = 2.5;       // px the mouse moves before the next piece of stroke
  var TIP_W = 24, TIP_H = 64;   // the painted brush tip, along x across
  var PRESS = 0.7;      // how much paint each press of the tip leaves
  var LOADS = 4;        // versions of the tip, each bristle holding more or less paint...
  var LOAD_PX = 36;     // ...handed over from one to the next every this many px
  var SOAK = 0.3;       // how much lighter the paint gets as you keep going...
  var SOAK_MS = 5000;   // ...reached after this long
  var BLOT = 0.9;       // the pooled mark where you press, times WIDTH
  var TILE = 1024;      // tile height in CSS px

  var pen = 0;              // index into COLORS
  var palette = null, dots = [], paletteTimer = 0;

  function buildPalette() {
    palette = document.createElement('div');
    palette.className = 'draw-palette';
    // a labelled region, so it isn't stray content outside the landmarks
    palette.setAttribute('role', 'region');
    palette.setAttribute('aria-label', 'Pen color');
    // closed, it is invisible (opacity 0): keep its buttons out of the tab order
    palette.inert = true;
    palette.innerHTML = trayArt();
    // positions set through the style object: the page's CSP blocks inline style text
    Array.prototype.forEach.call(palette.querySelectorAll('.draw-palette__pan'), function (el, i) {
      el.style.left = COLORS[i][2] + 'px';
      el.style.top = COLORS[i][3] + 'px';
    });
    COLORS.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'draw-palette__dot';
      b.setAttribute('aria-label', c[0]);
      b.style.left = c[2] + 'px';
      b.style.top = c[3] + 'px';
      b.style.setProperty('--c', c[1]);
      b.style.setProperty('--i', i);
      b.innerHTML = '<span class="draw-palette__paint"></span>';
      b.addEventListener('click', function () { choose(i); });
      palette.appendChild(b);
      dots.push(b);
    });
    palette.addEventListener('pointerenter', function () { clearTimeout(paletteTimer); });
    palette.addEventListener('pointerleave', function () {
      if (palette.classList.contains('is-open')) wait(LEAVE_MS);
    });
    document.body.appendChild(palette);
    mark();
  }
  function mark() {
    dots.forEach(function (d, i) { d.setAttribute('aria-pressed', i === pen ? 'true' : 'false'); });
  }
  function wait(ms) {
    clearTimeout(paletteTimer);
    paletteTimer = setTimeout(closeRing, ms);
  }
  function openRing() {
    if (!palette) buildPalette();
    clearTimeout(paletteTimer);
    if (palette.classList.contains('is-open')) return;
    void palette.offsetWidth;   // settle the closed state so the pop animates
    palette.classList.add('is-open');
    palette.inert = false;
    mark();
  }
  function closeRing() {
    clearTimeout(paletteTimer);
    if (!palette) return;
    if (palette.contains(document.activeElement)) document.activeElement.blur();
    palette.classList.remove('is-open');   // after the pause, it always goes away
    palette.inert = true;
  }
  function choose(i) {
    pen = i;
    mark();
    wait(PICKED_MS);
  }
  // Watercolor: the paint thins (mixes toward the white page) the longer the
  // brush is down, quickly at first and then leveling off.
  function shade(hex, t) {
    var x = Math.min(1, t / SOAK_MS);
    var k = SOAK * (1 - (1 - x) * (1 - x));
    var n = parseInt(hex.slice(1), 16);
    var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 'rgb(' + Math.round(r + (255 - r) * k) + ',' + Math.round(g + (255 - g) * k) + ',' +
      Math.round(b + (255 - b) * k) + ')';
  }
  function widthAt(t) {
    var left = INK_MS - t;
    if (left >= FADE_MS) return WIDTH;
    return Math.max(0, WIDTH * (left / FADE_MS));
  }

  var layer = null, tiles = {}, dpr = 1, pageW = 0, relayoutFrame = 0;
  // A point: { u, a, b, t, x, y }. u is its place across the text column (0 to
  // 1, beyond in the margins). a and b are the block edges just above and
  // below it ({ el, bottom }), t how far it sits between them (in px past a
  // when there is no edge below). x and y are its spot on the page now.
  // A segment: [point, point, width, 'rgb(...)'].
  var segments = [];
  var drawing = false, last = null, startTime = 0;
  var lastTime = 0, pace = 1;   // brush pressure: faster strokes run thinner
  var brush = null, dabs = 0, lastW = 0, travel = 0;

  function build() {
    layer = document.createElement('div');
    layer.className = 'about-draw';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    layout();
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(document.body);
  }
  function relayout() {
    if (!relayoutFrame) relayoutFrame = requestAnimationFrame(layout);
  }
  var column = null, edges = null;   // measured once per stroke
  function columnBox() {
    var el = document.querySelector('main') || document.body;
    var r = el.getBoundingClientRect();
    return { left: r.left + window.scrollX, width: r.width || 1 };
  }
  function edgeY(e, cache) {
    if (!e.el) return 0;   // the top of the page
    var r = cache && cache.get(e.el);
    if (!r) { r = e.el.getBoundingClientRect(); if (cache) cache.set(e.el, r); }
    return (e.bottom ? r.bottom : r.top) + window.scrollY;
  }
  function measure() {
    column = columnBox();
    var list = Array.prototype.slice.call(document.querySelectorAll(MARKS));
    // skip blocks inside other blocks (a paragraph inside a scroller)
    list = list.filter(function (el) {
      return !list.some(function (o) { return o !== el && o.contains(el); });
    });
    edges = [{ el: null, bottom: false, y: 0 }];
    list.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      edges.push({ el: el, bottom: false, y: r.top + window.scrollY });
      edges.push({ el: el, bottom: true, y: r.bottom + window.scrollY });
    });
  }
  function pin(clientX, clientY) {
    var x = clientX + window.scrollX, y = clientY + window.scrollY;
    var a = edges[0], b = null;
    for (var i = 1; i < edges.length; i++) {
      var e = edges[i];
      if (e.y <= y && e.y >= a.y) a = e;
      if (e.y > y && (!b || e.y < b.y)) b = e;
    }
    return {
      u: (x - column.left) / column.width,
      a: a, b: b,
      t: b ? (y - a.y) / (b.y - a.y) : y - a.y,
      x: x, y: y
    };
  }
  function place(p, col, cache) {
    p.x = col.left + p.u * col.width;
    var ya = edgeY(p.a, cache);
    p.y = p.b ? ya + (edgeY(p.b, cache) - ya) * p.t : ya + p.t;
  }
  function fitHeight() {
    layer.style.height = '0px';
    layer.style.height = root.scrollHeight + 'px';
  }
  function layout() {
    relayoutFrame = 0;
    if (!layer || layer.hidden) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    pageW = root.clientWidth;
    layer.innerHTML = '';
    tiles = {};
    fitHeight();
    var cache = new Map(), col = columnBox(), i;
    for (i = 0; i < segments.length; i++) {
      place(segments[i][0], col, cache);
      if (segments[i][1] !== segments[i][0]) place(segments[i][1], col, cache);
    }
    for (i = 0; i < segments.length; i++) paint(segments[i]);
  }
  function tile(n) {
    if (tiles[n]) return tiles[n];
    var c = document.createElement('canvas');
    c.width = Math.round(pageW * dpr);
    c.height = Math.round(TILE * dpr);
    c.style.top = n * TILE + 'px';
    c.style.width = pageW + 'px';
    c.style.height = TILE + 'px';
    layer.appendChild(c);
    var ctx = c.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tiles[n] = ctx;
    return ctx;
  }
  // A segment: [from, to, width at to, color, brush, time, width at from,
  // distance along the stroke at to, distance at from]. brush is the
  // stroke's painted tip; null marks the pooled blot at the start.
  function paint(s) {
    var a = s[0], b = s[1], pad = s[2] + 2;
    var top = Math.floor((Math.min(a.y, b.y) - pad) / TILE);
    var bottom = Math.floor((Math.max(a.y, b.y) + pad) / TILE);
    for (var n = Math.max(0, top); n <= bottom; n++) {
      var ctx = tile(n);
      ctx.setTransform(dpr, 0, 0, dpr, 0, -n * TILE * dpr);
      if (!s[4]) blot(ctx, s); else stamps(ctx, s, n * TILE * dpr);
      ctx.globalAlpha = 1;
    }
  }
  // Where the brush lands the paint pools: a soft wash with a fuller middle.
  function blot(ctx, s) {
    var p = s[0], r = s[2] / 2;
    ctx.fillStyle = s[3];
    ctx.globalAlpha = 0.28;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  // The tip is pressed onto the page over and over along the segment, turned
  // to the direction of travel. Its bristle marks line up from press to press
  // into streaks, and there are no joints, so curves stay whole. A wet tip
  // gives way to a drier, patchier one as the press goes on.
  function stamps(ctx, s, shift) {
    var a = s[0], b = s[1];
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 0.01) return;
    var tips = tinted(s[4], s[3]), br = s[4];
    var dry = Math.min(1, s[5] / INK_MS);
    var cos = dx / len, sin = dy / len;
    var d0 = s[8], d1 = s[7];
    var gap = Math.max(0.6, Math.min(s[6], s[2]) * 0.1);
    for (var d = Math.ceil(d0 / gap) * gap; d <= d1; d += gap) {
      var f = d1 > d0 ? (d - d0) / (d1 - d0) : 1;
      var w = s[6] + (s[2] - s[6]) * f;
      if (w <= 0.15) continue;
      var x = a.x + dx * f, y = a.y + dy * f;
      // wetness wavers along the stroke, so the color pools and thins
      var waver = 0.8 + 0.2 * Math.sin(d * br.f + br.ph) * Math.sin(d * br.f * 0.41 + br.ph * 1.7);
      ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, x * dpr, y * dpr - shift);
      // the edges run ragged: the mark swells, narrows and drifts a little
      w *= 1 + 0.09 * Math.sin(d * 0.08 + br.ph) + 0.05 * Math.sin(d * 0.23 + br.ph * 3.1);
      ctx.translate(0, w * 0.05 * Math.sin(d * 0.06 + br.ph * 2.3));
      var along = w * 0.55;
      // each bristle's paint comes and goes: blend from one load to the next
      var q = d / LOAD_PX + br.ph, k = Math.floor(q), m = q - k;
      m = m * m * (3 - 2 * m);
      press(ctx, tips[0][k % LOADS], PRESS * waver * (1 - dry) * (1 - m), along, w);
      press(ctx, tips[0][(k + 1) % LOADS], PRESS * waver * (1 - dry) * m, along, w);
      press(ctx, tips[1][k % LOADS], PRESS * waver * dry * (1 - m), along, w);
      press(ctx, tips[1][(k + 1) % LOADS], PRESS * waver * dry * m, along, w);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, -shift);
  }
  function press(ctx, tip, alpha, along, w) {
    if (alpha < 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.drawImage(tip, -along / 2, -w / 2, along, w);
  }
  // A tip painted for each stroke: bristle marks across its width, each its
  // own thickness and wetness (fuller in the middle, sparser at the edges),
  // over a faint wash. It comes in a few loads, where some bristles hold
  // little paint, so streaks fade in and out along the stroke. The dry tips
  // keep the same bristles, broken into flecks, with the weaker ones gone.
  function makeBrush() {
    // clumps of bristles with uneven gaps between them, a few px of the tip each
    var hairs = [], y = 2 + Math.random() * 2;
    while (y < TIP_H - 3) {
      var h = 3 + Math.random() * 5;
      var o = (y + h / 2) / TIP_H;   // 0 to 1 across
      var edge = Math.abs(o - 0.5) * 2;
      y += h + (Math.random() < 0.5 ? Math.random() * 1.5 : 1.5 + Math.random() * 3.5);
      hairs.push({
        o: o,
        h: h,
        len: 0.55 + Math.random() * 0.4,
        a: (0.45 + Math.random() * 0.55) * (1 - edge * 0.45),
        keep: Math.random() - edge * 0.5
      });
    }
    var wet = [], dry = [];
    for (var k = 0; k < LOADS; k++) {
      var load = hairs.map(function () { return Math.random() < 0.3 ? 0.15 + Math.random() * 0.3 : 0.7 + Math.random() * 0.3; });
      wet.push(tipArt(hairs, load, false));
      dry.push(tipArt(hairs, load, true));
    }
    return {
      wet: wet, dry: dry, tints: {},
      f: 0.02 + Math.random() * 0.04, ph: Math.random() * Math.PI * 2
    };
  }
  function tipArt(hairs, load, dry) {
    var c = document.createElement('canvas');
    c.width = TIP_W; c.height = TIP_H;
    var g = c.getContext('2d');
    g.fillStyle = '#000';
    if (!dry) {
      g.globalAlpha = 0.14;
      g.beginPath(); g.ellipse(TIP_W / 2, TIP_H / 2, TIP_W * 0.42, TIP_H * 0.46, 0, 0, Math.PI * 2); g.fill();
    }
    hairs.forEach(function (h, i) {
      if (dry && h.keep < 0.05) return;
      var y = h.o * TIP_H, half = TIP_W * h.len / 2;
      if (!dry) {
        g.globalAlpha = h.a * load[i];
        g.beginPath(); g.ellipse(TIP_W / 2, y, half, h.h / 2, 0, 0, Math.PI * 2); g.fill();
        return;
      }
      // flecks: the bristle skips as it drags
      for (var k = 0; k < 4; k++) {
        if (Math.random() < 0.35) continue;
        g.globalAlpha = h.a * load[i] * (0.6 + Math.random() * 0.4);
        g.beginPath();
        g.ellipse(TIP_W / 2 - half + (k + 0.5) * half / 2, y, half / 4 + 0.6, h.h * 0.35, 0, 0, Math.PI * 2);
        g.fill();
      }
    });
    return c;
  }
  // The tip in one color, kept for the rest of the stroke.
  function tinted(br, color) {
    if (br.tints[color]) return br.tints[color];
    var out = [br.wet, br.dry].map(function (set) { return set.map(function (src) {
      var c = document.createElement('canvas');
      c.width = TIP_W; c.height = TIP_H;
      var g = c.getContext('2d');
      g.drawImage(src, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, TIP_W, TIP_H);
      return c;
    }); });
    br.tints[color] = out;
    return out;
  }

  // Is the pointer on, or within the buffer of, a link or a scroller?
  function within(rect, x, y, gap) {
    return x >= rect.left - gap && x <= rect.right + gap && y >= rect.top - gap && y <= rect.bottom + gap;
  }
  function nearControl(x, y, target) {
    if (target instanceof Element && target.closest(SKIP)) return true;
    if (palette && palette.classList.contains('is-open') &&
        within(palette.getBoundingClientRect(), x, y, NEAR_LINK)) return true;
    var list = document.querySelectorAll(SCROLLERS), i, j, rects;
    for (i = 0; i < list.length; i++) {
      if (within(list[i].getBoundingClientRect(), x, y, NEAR_SCROLLER)) return true;
    }
    list = document.querySelectorAll(LINKS);
    for (i = 0; i < list.length; i++) {
      rects = list[i].getClientRects();   // one per line for a wrapped link
      for (j = 0; j < rects.length; j++) {
        if (within(rects[j], x, y, NEAR_LINK)) return true;
      }
    }
    return false;
  }

  var hoverFrame = 0, hoverX = 0, hoverY = 0, hoverTarget = null;
  function hover() {
    hoverFrame = 0;
    root.classList.toggle('draw-near', nearControl(hoverX, hoverY, hoverTarget));
  }

  function down(e) {
    if (e.button !== 0 || e.pointerType !== 'mouse') return;
    if (root.classList.contains('ask-open')) return;
    if (nearControl(e.clientX, e.clientY, e.target)) return;
    e.preventDefault();               // no text selection or image drag
    var sel = window.getSelection && window.getSelection();
    if (sel && sel.removeAllRanges) sel.removeAllRanges();
    drawing = true;
    startTime = performance.now();
    measure();
    last = pin(e.clientX, e.clientY);
    root.classList.add('is-drawing');
    openRing();
    lastTime = startTime;
    pace = 1;
    brush = makeBrush();
    dabs = 0;
    lastW = WIDTH * 0.35;
    // where the brush lands, the paint pools
    var s = [last, last, WIDTH * BLOT, COLORS[pen][1], null, 0, 0, 0];
    travel = 0;
    segments.push(s);
    paint(s);
  }
  function move(e) {
    if (!drawing) {
      if (e.pointerType !== 'mouse' || !layer || layer.hidden) return;
      hoverX = e.clientX; hoverY = e.clientY; hoverTarget = e.target;
      if (!hoverFrame) hoverFrame = requestAnimationFrame(hover);
      return;
    }
    var t = performance.now() - startTime;
    if (t >= INK_MS) return;   // dry: nothing comes out
    var x = e.clientX + window.scrollX, y = e.clientY + window.scrollY;
    if (Math.hypot(x - last.x, y - last.y) < STEP) return;   // wait for a real move
    var p = pin(e.clientX, e.clientY);
    var now = performance.now();
    var speed = Math.hypot(p.x - last.x, p.y - last.y) / Math.max(1, now - lastTime);
    var target = Math.max(0.5, Math.min(1.15, 1.2 - speed * 0.3));
    pace = pace * 0.8 + target * 0.2;
    lastTime = now;
    dabs++;
    var taper = Math.min(1, 0.35 + dabs * 0.13);   // the brush settles in after it lands
    var w = widthAt(t) * pace * taper;
    if (w <= 0.15) return;
    var from = travel;
    travel += Math.hypot(p.x - last.x, p.y - last.y);
    // the paint lightens in steps, so each stroke only tints its tip a few times
    var s = [last, p, w, shade(COLORS[pen][1], Math.round(t / 250) * 250), brush, t, lastW, travel, from];
    paint(s);
    lastW = w;
    segments.push(s);
    last = p;
  }
  function up() {
    if (!drawing) return;
    drawing = false;
    last = null;
    root.classList.remove('is-drawing');
    if (palette && palette.classList.contains('is-open')) wait(WAIT_MS);
  }

  function on() {
    if (!layer) build();
    if (!palette) buildPalette();   // ready ahead of time, so the first pop animates
    palette.hidden = false;
    layer.hidden = false;
    root.classList.add('draw-on');
    relayout();
  }
  function off() {
    up();
    root.classList.remove('draw-on', 'draw-near');
    if (layer) layer.hidden = true;
    if (palette) { clearTimeout(paletteTimer); palette.classList.remove('is-open'); palette.hidden = true; }
  }

  document.addEventListener('pointerdown', function (e) { if (desktop.matches) down(e); });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  window.addEventListener('blur', up);
  window.addEventListener('scroll', function () {
    if (!drawing && hoverTarget && layer && !layer.hidden && !hoverFrame) {
      hoverTarget = document.elementFromPoint(hoverX, hoverY);
      hoverFrame = requestAnimationFrame(hover);
    }
  }, { passive: true });
  window.addEventListener('resize', relayout);

  function check() { desktop.matches ? on() : off(); }
  if (desktop.addEventListener) desktop.addEventListener('change', check);
  else if (desktop.addListener) desktop.addListener(check);
  check();
})();
