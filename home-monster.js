// More work peeker (desktop, styles in home.css): a little hand-drawn
// bean-shaped worker with a mustache and a hard hat, drawn like the TL;DR cat,
// sits behind the first line of the More work list with only his hat and eyes
// showing, looking over at the heading. Now and then he pops up, blinks at you
// and sinks back down. Everything below the line is clipped.
(function () {
  var list = document.querySelector('.home .more__list');
  if (!list) return;
  var wrap = document.createElement('div');
  wrap.className = 'more-monster';
  wrap.setAttribute('aria-hidden', 'true');
  var P = 'class="mm-paper"', I = 'class="mm-ink"', T = 'class="mm-ink mm-thin"';
  // The line is y = 72. A bean-shaped worker: hard hat, big eyes, mustache.
  wrap.innerHTML =
    '<svg viewBox="0 0 80 72">' +
      '<defs><filter id="more-monster-hand" x="-10%" y="-10%" width="120%" height="120%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="9"/>' +
        '<feDisplacementMap in="SourceGraphic" scale="1.3"/>' +
      '</filter></defs>' +
      '<g class="mm-body" filter="url(#more-monster-hand)">' +
        // bean-shaped head, a little wider toward the bottom
        '<path ' + P + ' d="M14 76 C12 60 15.5 42 27 35.5 L53 35.5 C64.5 42 68 60 66 76 Z"/>' +
        '<path ' + I + ' d="M14.2 76 C12 60 15.5 42 27 35.5 M53 35.5 C64.5 42 68 60 65.8 76"/>' +
        // bushy mustache
        '<path d="M40 61.2 C36 58.4 29.6 58.6 26 62.6 C24.4 64.4 25.4 67 28 66.6 C31.2 66.2 34 65 36.4 64.6 C38.4 64.2 39.4 64.9 40 65.8 C40.6 64.9 41.6 64.2 43.6 64.6 C46 65 48.8 66.2 52 66.6 C54.6 67 55.6 64.4 54 62.6 C50.4 58.6 44 58.4 40 61.2 Z" fill="#151515"/>' +
        // big eyes
        '<g class="mm-eyes">' +
          '<ellipse ' + P + ' cx="32" cy="48.6" rx="7.6" ry="9.6"/><ellipse ' + I + ' cx="32" cy="48.6" rx="7.6" ry="9.6"/>' +
          '<ellipse ' + P + ' cx="48" cy="48.6" rx="7.6" ry="9.6"/><ellipse ' + I + ' cx="48" cy="48.6" rx="7.6" ry="9.6"/>' +
          '<g class="mm-look">' +
            '<ellipse cx="32" cy="50" rx="3.7" ry="4.8" fill="#151515"/><ellipse cx="48" cy="50" rx="3.7" ry="4.8" fill="#151515"/>' +
            '<circle cx="33.2" cy="48.2" r="1.1" fill="#FFFFFF"/><circle cx="49.2" cy="48.2" r="1.1" fill="#FFFFFF"/>' +
          '</g>' +
        '</g>' +
        // hard hat, kept simple: a rounded dome, one raised center ridge that
        // stands up above the dome with a squared top and flares out at the bottom, and a straight, thick brim
        '<g class="mm-hat">' +
          '<path ' + P + ' d="M17 32.4 C17 20 20.4 12 27.4 9 C31.4 7.4 35.4 7 40 7 C44.6 7 48.6 7.4 52.6 9 C59.6 12 63 20 63 32.4 Z"/>' +
          '<path ' + I + ' d="M17 32.4 C17 20 20.4 12 27.4 9 C31.4 7.4 35.4 7 40 7 C44.6 7 48.6 7.4 52.6 9 C59.6 12 63 20 63 32.4"/>' +
          '<path ' + P + ' d="M29.4 32 C33.4 30.4 34.2 27.6 34.2 22 L34.2 4.6 C34.2 2.6 35.2 1.8 37 1.8 L43 1.8 C44.8 1.8 45.8 2.6 45.8 4.6 L45.8 22 C45.8 27.6 46.6 30.4 50.6 32 Z"/>' +
          '<path ' + I + ' d="M29.4 32 C33.4 30.4 34.2 27.6 34.2 22 L34.2 4.6 C34.2 2.6 35.2 1.8 37 1.8 L43 1.8 C44.8 1.8 45.8 2.6 45.8 4.6 L45.8 22 C45.8 27.6 46.6 30.4 50.6 32"/>' +
          '<path ' + P + ' d="M14.6 31.4 L65.4 31.4 C67.6 31.4 68.6 32.6 68.6 34.4 C68.6 36.2 67.6 37.4 65.4 37.4 L14.6 37.4 C12.4 37.4 11.4 36.2 11.4 34.4 C11.4 32.6 12.4 31.4 14.6 31.4 Z"/>' +
          '<path ' + I + ' d="M14.6 31.4 L65.4 31.4 C67.6 31.4 68.6 32.6 68.6 34.4 C68.6 36.2 67.6 37.4 65.4 37.4 L14.6 37.4 C12.4 37.4 11.4 36.2 11.4 34.4 C11.4 32.6 12.4 31.4 14.6 31.4 Z"/>' +
        '</g>' +
        '</g>' +
      '</g>' +
    '</svg>';
  list.appendChild(wrap);
}());
