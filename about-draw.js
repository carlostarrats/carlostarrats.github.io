// About page doodling (desktop only, styles in page.css, `.draw-on`).
// The cursor is a pencil; press and drag anywhere that isn't a link, button,
// scroller or the nav to draw. Near those (NEAR_LINK / NEAR_SCROLLER px) the
// cursor goes back to normal and a press doesn't draw. The line starts black
// and runs purple, blue, green, yellow, orange, red and back to black the
// longer you hold. The pen runs dry after INK_MS: the line thins out and stops
// until you let go and press again.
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
    '.ask-overlay, .ask-trigger, .contact-float, .play-rain';
  // ...and the buffer kept around them.
  var LINKS = 'main a, main button, main [role="button"], main input, main select, main textarea, main summary, footer a';
  var SCROLLERS = '.library__scroll, .work-history__viewport, .github-activity__scroll';
  var NEAR_LINK = 20;
  var NEAR_SCROLLER = 28;
  // Blocks whose top and bottom edges the drawing follows down the page.
  var MARKS =
    'main h1, main h2, main p, .about-photos, .about-records, .about-row, ' +
    '.work-history__viewport, .library__scroll, .github-activity__scroll, footer';

  // One loop: black, purple, blue, green, yellow, orange, red, then black again.
  var COLORS = [
    [21, 21, 21],    // black
    [128, 64, 230],  // purple
    [40, 100, 240],  // blue
    [30, 160, 85],   // green
    [240, 185, 0],   // yellow
    [255, 128, 20],  // orange
    [232, 46, 46]    // red
  ];
  var START_MS = 500;   // pure black before the first shift
  var STEP_MS = 1100;   // time from one color to the next
  var INK_MS = 12000;   // how long one press can draw
  var FADE_MS = 2000;   // the last stretch, where the line thins out
  var WIDTH = 2.6;
  var TILE = 1024;      // tile height in CSS px

  function colorAt(t) {
    if (t <= START_MS) return COLORS[0];
    var p = (t - START_MS) / STEP_MS;
    var i = Math.floor(p);
    var f = p - i;
    f = f * f * (3 - 2 * f);
    var a = COLORS[i % COLORS.length];
    var b = COLORS[(i + 1) % COLORS.length];
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    ];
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
  function paint(s) {
    var a = s[0], b = s[1], pad = s[2];
    var top = Math.floor((Math.min(a.y, b.y) - pad) / TILE);
    var bottom = Math.floor((Math.max(a.y, b.y) + pad) / TILE);
    for (var n = Math.max(0, top); n <= bottom; n++) {
      var ctx = tile(n);
      ctx.setTransform(dpr, 0, 0, dpr, 0, -n * TILE * dpr);
      ctx.strokeStyle = s[3];
      ctx.lineWidth = s[2];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x + (a === b ? 0.01 : 0), b.y);
      ctx.stroke();
    }
  }

  // Is the pointer on, or within the buffer of, a link or a scroller?
  function within(rect, x, y, gap) {
    return x >= rect.left - gap && x <= rect.right + gap && y >= rect.top - gap && y <= rect.bottom + gap;
  }
  function nearControl(x, y, target) {
    if (target instanceof Element && target.closest(SKIP)) return true;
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
    // a dot, so a single click leaves a mark
    var c = colorAt(0);
    var s = [last, last, WIDTH, 'rgb(' + c.join(',') + ')'];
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
    var w = widthAt(t);
    if (w <= 0.15) return;
    var p = pin(e.clientX, e.clientY);
    var c = colorAt(t);
    var s = [last, p, w, 'rgb(' + c.join(',') + ')'];
    segments.push(s);
    paint(s);
    last = p;
  }
  function up() {
    if (!drawing) return;
    drawing = false;
    last = null;
    root.classList.remove('is-drawing');
  }

  function on() {
    if (!layer) build();
    layer.hidden = false;
    root.classList.add('draw-on');
    relayout();
  }
  function off() {
    up();
    root.classList.remove('draw-on', 'draw-near');
    if (layer) layer.hidden = true;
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
