// Contact: the links drift slowly above the drawing, like thoughts.
// Each link follows its own slow loop. Hovering or focusing a link eases
// that one link to a stop (no snap), so it is easy to click; the others
// keep moving. With reduced motion, or on a phone, the links stay still.
(function () {
  var items = document.querySelectorAll('.contact-float__item');
  if (!items.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Amplitude (px) and speed per link, so they never move in step.
  var paths = [
    { ax: 16, ay: 8, fx: 0.31, fy: 0.47, p: 0.0 },
    { ax: 18, ay: 8, fx: 0.27, fy: 0.41, p: 2.1 },
    { ax: 12, ay: 8, fx: 0.35, fy: 0.29, p: 4.2 },
    { ax: 12, ay: 8, fx: 0.24, fy: 0.38, p: 1.3 }
  ];

  var state = Array.prototype.map.call(items, function (item, i) {
    var s = { el: item, path: paths[i % paths.length], t: 0, speed: 1, hold: false };
    var link = item.querySelector('a');
    item.addEventListener('pointerenter', function () { s.hold = true; });
    item.addEventListener('pointerleave', function () { s.hold = false; });
    if (link) {
      link.addEventListener('focus', function () { s.hold = true; });
      link.addEventListener('blur', function () { s.hold = false; });
    }
    return s;
  });

  var phone = window.matchMedia('(max-width: 799px)');
  var last = null;

  function frame(now) {
    var dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05);
    last = now;
    if (phone.matches) {
      // Phone: the links stack and stay still.
      state.forEach(function (s) { s.el.style.transform = ''; });
      requestAnimationFrame(frame);
      return;
    }
    state.forEach(function (s) {
      s.speed += ((s.hold ? 0 : 1) - s.speed) * Math.min(dt * 4, 1);
      s.t += dt * s.speed;
      var a = s.path;
      var x = Math.sin(s.t * a.fx * Math.PI * 2 * 0.4 + a.p) * a.ax;
      var y = Math.cos(s.t * a.fy * Math.PI * 2 * 0.4 + a.p * 1.7) * a.ay;
      s.el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
    });
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}());
