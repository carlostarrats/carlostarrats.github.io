// More work birds (desktop, styles in home.css): a few small hand-drawn birds,
// drawn in line like the TL;DR cat, fly in when the More work list comes into
// view and perch on its top line. Move the cursor near them and they take off,
// fly one loop around where the cursor was, and land back on the line (away
// from the cursor).
(function () {
  var list = document.querySelector('.home .more__list');
  if (!list || !window.matchMedia) return;
  var desktop = window.matchMedia('(min-width: 800px) and (hover: hover)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Sitting bird, facing right. (0, 0) is its feet on the line.
  var SIT =
    '<path class="bird-paper" d="M1.6 -3.4 L8.2 -6 C8.8 -9.8 12 -12.2 16 -12 C16.6 -14.6 18.6 -16 20.8 -15.6 C22.6 -15.2 23.6 -13.8 23.6 -12.2 L26.6 -11.4 L23.4 -10.6 C23 -6.6 20 -3.6 15.6 -3 C12.4 -2.6 9.8 -3.4 8.4 -4.6 Z"/>' +
    '<path class="bird-ink" d="M1.6 -3.4 L8.2 -6 C8.8 -9.8 12 -12.2 16 -12 C16.6 -14.6 18.6 -16 20.8 -15.6 C22.6 -15.2 23.6 -13.8 23.6 -12.2 L26.6 -11.4 L23.4 -10.6 C23 -6.6 20 -3.6 15.6 -3 C12.4 -2.6 9.8 -3.4 8.4 -4.6 Z"/>' +
    '<path class="bird-ink bird-thin" d="M10.6 -7.2 C12.8 -9.4 16.2 -9.6 18.6 -7.8"/>' +
    '<circle cx="21.2" cy="-13" r="0.95" class="bird-eye"/>' +
    '<path class="bird-ink bird-thin" d="M14.4 -3 L14 0 M17 -3.3 L17.4 0"/>';
  // Flying: the classic sketched bird, two arched wings meeting at a small
  // body. Four wing positions, played in a loop: up, half, down, half.
  function wings(tipY, ctrlY, tipX) {
    return 'M' + tipX + ' ' + tipY + ' Q' + (8 + tipX * 0.2) + ' ' + ctrlY + ' 14 -10 Q' + (20 - tipX * 0.2) + ' ' + ctrlY + ' ' + (28 - tipX) + ' ' + tipY;
  }
  var FRAMES = [wings(-19, -18.5, 5), wings(-14.5, -15.5, 2), wings(-6.5, -9, 3.5), wings(-14.5, -15.5, 2)];

  var N = 5;
  var layer = document.createElement('div');
  layer.className = 'more-birds';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<svg width="0" height="0" style="position:absolute"><defs>' +
      '<filter id="more-birds-hand" x="-20%" y="-20%" width="140%" height="140%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4"/>' +
        '<feDisplacementMap in="SourceGraphic" scale="0.9"/>' +
      '</filter>' +
    '</defs></svg>';
  var birds = [];
  for (var i = 0; i < N; i++) {
    var el = document.createElement('div');
    el.className = 'bird';
    el.innerHTML =
      '<svg viewBox="0 -23 28 25" class="bird-svg">' +
        '<g filter="url(#more-birds-hand)">' +
          '<g class="bird-sit">' + SIT + '</g>' +
          // drawn half again as big, so a flying bird is the size of a sitting one
          '<g class="bird-fly" transform="translate(14 -10) scale(1.5) translate(-14 10)">' +
            '<path class="bird-ink bird-wings" d="' + FRAMES[0] + '"/>' +
            '<ellipse class="bird-paper" cx="14" cy="-9.6" rx="2.4" ry="1.7"/>' +
            '<ellipse class="bird-ink bird-thin" cx="14" cy="-9.6" rx="2.4" ry="1.7"/>' +
          '</g>' +
        '</g>' +
      '</svg>';
    layer.appendChild(el);
    birds.push({
      el: el,
      inner: el.querySelector('.bird-svg'),
      wingPath: el.querySelector('.bird-wings'),
      state: 'away',        // away | orbit | land | sitting
      x: 0, y: 0, vx: 0, vy: 0,
      perch: 0,             // perch x as a share of the line's width
      face: i % 2 ? -1 : 1, // 1 right, -1 left; only changes when it lands
      frame: 0, flapT: 0,
      a0: 0, aT: 0, r: 0, t0: 0, dur: 0
    });
  }
  list.appendChild(layer);

  var W = list.clientWidth;
  var center = { x: 0, y: 0 };
  var raf = 0, last = 0, arrived = false;

  // Perches: two little groups, kept clear of the cursor and of the heading.
  function pickPerches(avoidX) {
    var spots = [], tries = 0;
    var groups = [0.42 + Math.random() * 0.12, 0.72 + Math.random() * 0.2];
    for (var i = 0; i < N && tries < 400; tries++) {
      var g = groups[i < 2 ? 0 : 1];
      var x = (g + (Math.random() - 0.5) * 0.12) * W;
      x = Math.max(W * 0.3, Math.min(W - 16, x));
      if (avoidX != null && Math.abs(x - avoidX) < 90) continue;
      var ok = true;
      for (var j = 0; j < spots.length; j++) if (Math.abs(spots[j] - x) < 30) ok = false;
      if (!ok) continue;
      spots.push(x);
      i++;
    }
    while (spots.length < N) spots.push(W * (0.35 + spots.length * 0.13));
    spots.sort(function (a, b) { return a - b; });
    // match birds to the nearest spots, so they don't cross over each other
    var order = birds.slice().sort(function (a, b) { return a.x - b.x; });
    order.forEach(function (b, k) { b.perch = spots[k] / W; });
    // which way each one sits once it lands: a mix, never all the same way
    var faces = [1, -1, 1, -1, Math.random() < 0.5 ? 1 : -1];
    for (var f = faces.length - 1; f > 0; f--) { var g = Math.floor(Math.random() * (f + 1)), t = faces[f]; faces[f] = faces[g]; faces[g] = t; }
    birds.forEach(function (b, k) { b.landFace = faces[k]; });
  }

  function draw(b) {
    var flying = b.state === 'orbit' || b.state === 'land';
    // a slight bob with each wingbeat; a gentle lean into climbs and drops
    var bob = flying ? (b.frame === 0 ? -0.8 : b.frame === 2 ? 0.8 : 0) : 0;
    var tilt = flying ? Math.max(-12, Math.min(12, b.vy * 2)) * (b.vx < 0 ? -1 : 1) : 0;
    b.el.style.transform = 'translate(' + (b.x - 14).toFixed(1) + 'px,' + (b.y + bob).toFixed(1) + 'px)';
    b.inner.style.transform = (flying ? '' : 'scaleX(' + b.face + ') ') + 'rotate(' + tilt.toFixed(1) + 'deg)';
  }

  function sit(b) {
    b.state = 'sitting';
    b.x = b.perch * W; b.y = 0; b.vx = b.vy = 0;
    b.el.classList.remove('is-flying');
    b.el.classList.add('is-sitting');
    draw(b);
  }

  function fly(b) {
    b.el.classList.add('is-flying');
    b.el.classList.remove('is-sitting');
  }

  // Steering toward a point; `arrive` slows down near it.
  function steer(b, tx, ty, max, k, arrive) {
    var dx = tx - b.x, dy = ty - b.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var sp = arrive ? Math.min(max, d * 0.085 + 0.4) : max;
    b.vx += (dx / d * sp - b.vx) * k;
    b.vy += (dy / d * sp - b.vy) * k;
    b.x += b.vx; b.y += b.vy;
    return d;
  }

  function step(t) {
    var dt = Math.min(50, t - (last || t)); last = t;
    var n = dt / 16.7, busy = false;
    birds.forEach(function (b) {
      if (b.state !== 'orbit' && b.state !== 'land') return;
      busy = true;
      var px = b.perch * W;
      if (b.state === 'orbit') {
        // one loop around the spot, then head home
        var p = Math.min(1, (t - b.t0) / b.dur);
        var a = b.a0 + b.aT * p;
        steer(b, center.x + Math.cos(a) * b.r, center.y + Math.sin(a) * b.r * 0.6, 6, 0.12 * n, false);
        if (p >= 1) b.state = 'land';
      } else {
        // come in from above and a little to the side, then drop onto the perch
        var side = b.x < px ? -1 : 1;
        var high = Math.abs(b.x - px) > 26 || b.y < -40;
        var d = high ? steer(b, px + side * 18, -34, 6, 0.08 * n, true)
                     : steer(b, px, 0, 3.6, 0.14 * n, true);
        if (!high && d < 1.2) { b.face = b.landFace || -side; sit(b); return; }
      }
      // wingbeats: quick while climbing or looping, slower coming down to land
      b.flapT += dt;
      var beat = b.state === 'land' && b.vy > 0.4 ? 95 : 55;
      if (b.flapT > beat) { b.flapT = 0; b.frame = (b.frame + 1) % FRAMES.length; b.wingPath.setAttribute('d', FRAMES[b.frame]); }
      draw(b);
    });
    if (busy) raf = requestAnimationFrame(step);
    else { raf = 0; last = 0; }
  }

  function run() { if (!raf) raf = requestAnimationFrame(step); }

  // Each bird starts just out of sight on whichever window edge is nearer
  // its perch (the top, or the right side, which on wide windows is a long
  // way off). Worked out at the moment it takes off, from where the list is
  // on screen right then, so a scroll can't carry it far out of view first.
  function launch(b) {
    var r = list.getBoundingClientRect();
    var px = b.perch * W;
    var fromTop = r.top + 6;                               // up to just past the top edge
    var fromRight = window.innerWidth - r.left + 18 - px;  // across to just past the right edge
    if (fromTop <= fromRight) {
      b.x = px + 120 + Math.random() * 160;
      b.y = -fromTop - Math.random() * 10;
    } else {
      b.x = px + fromRight + Math.random() * 10;
      b.y = -90 - Math.random() * 120;
    }
    var dx = px - b.x, dy = -b.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    b.vx = dx / d * 6; b.vy = dy / d * 6;
    b.state = 'land';
    fly(b);
    draw(b);
    run();
  }

  function arrive() {
    if (arrived) return;
    arrived = true;
    W = list.clientWidth;
    pickPerches(null);
    birds.forEach(function (b, i) {
      // the first one right away, the rest close behind
      setTimeout(function () { launch(b); }, i ? i * 220 + Math.random() * 120 : 0);
    });
  }

  function scatter(cx, cy) {
    center.x = cx; center.y = Math.min(cy, -55);
    pickPerches(cx);
    var now = performance.now();
    birds.forEach(function (b, i) {
      if (b.state !== 'sitting') return;
      fly(b);
      b.state = 'orbit';
      b.vx = (Math.random() - 0.5) * 2;
      b.vy = -3.5 - Math.random() * 1.5;
      b.r = 44 + i * 9;
      // start the loop from where the bird is, all going the same way round
      b.a0 = Math.atan2((b.y - 30 - center.y) / 0.6, b.x - center.x);
      b.aT = Math.PI * 2;
      b.t0 = now + i * 40;
      b.dur = 1500 + Math.random() * 300;
    });
    run();
  }

  // Cursor near a sitting bird.
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !arrived || still.matches) return;
    var r = list.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (y < -48 || y > 14) return;
    for (var i = 0; i < N; i++) {
      var b = birds[i];
      if (b.state === 'sitting' && Math.abs(x - b.x) < 34) { scatter(x, y); return; }
    }
  });

  window.addEventListener('resize', function () {
    W = list.clientWidth;
    birds.forEach(function (b) { if (b.state === 'sitting') sit(b); });
  });

  function start() {
    if (!desktop.matches) return;
    if (still.matches) {
      // no flying: they're just sitting there
      arrived = true;
      pickPerches(null);
      birds.forEach(sit);
      return;
    }
    // Come in once the list is on screen and the page has stopped scrolling
    // (a fast scroll keeps going for a moment after the list shows up).
    var visible = false, lastScroll = 0, waitT = 0;
    function tryArrive() {
      clearTimeout(waitT);
      if (!visible || arrived) return;
      var quiet = performance.now() - lastScroll;
      if (quiet >= 80) arrive();
      else waitT = setTimeout(tryArrive, 80 - quiet);
    }
    window.addEventListener('scroll', function () { lastScroll = performance.now(); if (visible) tryArrive(); }, { passive: true });
    new IntersectionObserver(function (entries, io) {
      visible = entries[0].isIntersecting;
      if (visible) { tryArrive(); if (arrived) io.disconnect(); }
    }, { threshold: 0 }).observe(list);
  }
  start();
}());
