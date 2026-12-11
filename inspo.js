/* About, "Designers who inspire me": hovering or focusing a name shows one
   piece of their work under it; tap toggles it; Escape closes it. */
(function () {
  var WORK = {
    'brockmann': { src: 'images/about/inspiration/brockmann.jpg', w: 767, h: 1100,
      alt: 'Josef Müller-Brockmann’s beethoven poster: black arcs radiating around a pale grey circle, small lowercase concert details',
      cap: 'Josef Müller-Brockmann, beethoven, Tonhalle Zürich, 1955' },
    'hofmann': { src: 'images/about/inspiration/hofmann.jpg', w: 773, h: 1100,
      alt: 'Armin Hofmann’s Giselle poster: the title set vertically in white beside a blurred black-and-white dancer',
      cap: 'Armin Hofmann, Giselle, Basler Freilichtspiele, 1959' },
    'gerstner': { src: 'images/about/inspiration/gerstner.jpg', w: 880, h: 841,
      alt: 'A Karl Gerstner colour work: a red T stepping through violets inside a dark square',
      cap: 'Karl Gerstner, colour experiment' },
    'weingart': { src: 'images/about/inspiration/weingart.jpg', w: 723, h: 1024,
      alt: 'Wolfgang Weingart’s Typographic Process Nr. 5 poster: scattered black type, rules and stepped blocks tracing a train journey',
      cap: 'Wolfgang Weingart, Typographic Process Nr. 5, 1971–74' },
    'aicher': { src: 'images/about/inspiration/aicher.jpg', w: 778, h: 1100,
      alt: 'Otl Aicher’s 1972 Munich Olympics running poster: sprinters in posterised green, lime and violet',
      cap: 'Otl Aicher, running poster, 1972 Munich Olympics' },
    'brodovitch': { src: 'images/about/inspiration/brodovitch.jpg', w: 880, h: 646,
      alt: 'Alexey Brodovitch’s Harper’s Bazaar spread The Consensus of Opinion: a Man Ray photograph of a woman in black beside a slanted column of text',
      cap: 'Alexey Brodovitch, Harper’s Bazaar, photograph by Man Ray' },
    'yagi': { src: 'images/about/inspiration/yagi.jpg', w: 641, h: 850,
      alt: 'Tamotsu Yagi’s ski boot designs for Nara Sports: bright red and blue boots with his own lettering, on black stones, framed by a pale alphabet',
      cap: 'Tamotsu Yagi, ski boot designs for Nara Sports' },
    'brody': { src: 'images/about/inspiration/brody.jpg', w: 880, h: 880,
      alt: 'Neville Brody’s Nike campaign: “just bounce it” in large mixed type across a close-up face',
      cap: 'Neville Brody, Nike campaign' },
    'saville': { src: 'images/about/inspiration/saville.jpg', w: 880, h: 879,
      alt: 'Peter Saville’s sleeve for New Order’s Power, Corruption & Lies: a Fantin-Latour painting of roses with a strip of colour code',
      cap: 'Peter Saville, Power, Corruption & Lies, New Order, 1983' },
    'tdr': { src: 'images/about/inspiration/tdr.jpg', w: 860, h: 880,
      alt: 'The Designers Republic’s WipEout cover: a racing ship, Japanese type and team logos on pale blue and orange',
      cap: 'The Designers Republic, WipEout for PlayStation, 1995' },
    'jetset': { src: 'images/about/inspiration/jetset.jpg', w: 766, h: 1100,
      alt: 'Experimental Jetset’s poster for The Pillowman: “kleine oogjes” in heavy black type with the double o’s in pink',
      cap: 'Experimental Jetset, The Pillowman, De Theatercompagnie' },
    'bierut': { src: 'images/about/inspiration/bierut.jpg', w: 736, h: 933,
      alt: 'Michael Bierut’s MIT Media Lab identity: black-and-white maze-like letterforms on posters, a cube and a long printed strip',
      cap: 'Michael Bierut, MIT Media Lab identity, 2014' },
    'baron': { src: 'images/about/inspiration/baron.jpg', w: 880, h: 521,
      alt: 'A Vogue Paris spread by Fabien Baron: a blank left page facing a huge black italic letterform with a narrow column of text set inside it',
      cap: 'Fabien Baron, Vogue Paris' },
    'willey': { src: 'images/about/inspiration/willey.jpg', w: 513, h: 684,
      alt: 'A spread from The New York Times Magazine’s Life at 800 Feet issue, printed sideways, with towering condensed headline type over a photograph of the city',
      cap: 'Matt Willey, The New York Times Magazine, “Life at 800 Feet” issue' },
    'cooper': { src: 'images/about/inspiration/cooper.jpg', w: 880, h: 696,
      alt: 'A Visible Language Workshop poster by Muriel Cooper: names and project titles tilted at an angle in blue and white on black',
      cap: 'Muriel Cooper, Visible Language Workshop poster' },
    'maeda': { src: 'images/about/inspiration/maeda.jpg', w: 580, h: 820,
      alt: 'John Maeda’s Morisawa 10 poster: black-and-white letterforms stretched into vertical bands',
      cap: 'John Maeda, Morisawa 10, 1996' },
    'universal-everything': { video: 'images/about/inspiration/universal-everything.mp4', poster: 'images/about/inspiration/universal-everything.jpg?v=2', w: 880, h: 440,
      alt: 'A frame from Universal Everything’s Walking City: a white figure built from stacked rings',
      cap: 'Universal Everything, Walking City, 2014' },
    'field': { video: 'images/about/inspiration/field.mp4', poster: 'images/about/inspiration/field.jpg?v=2', w: 592, h: 334,
      alt: 'FIELD’s IBM Quantum Compass: a sphere of glowing blue and violet dots on white',
      cap: 'FIELD, IBM Quantum Compass' },
    dia: { video: 'images/about/inspiration/dia.mp4', poster: 'images/about/inspiration/dia.jpg', w: 592, h: 334,
      alt: 'DIA’s kinetic type for A-Trak: the words No Requests stretching and warping in black and white',
      cap: 'DIA, kinetic type for A-Trak' }
  };

  var open = null; // { el, card }
  var timer = null;

  function close() {
    clearTimeout(timer);
    if (!open) return;
    var o = open;
    open = null;
    o.el.setAttribute('aria-expanded', 'false');
    o.card.classList.remove('is-in');
    setTimeout(function () { o.card.remove(); }, 200);
  }

  function show(el) {
    clearTimeout(timer);
    if (open && open.el === el) return;
    close();
    var d = WORK[el.getAttribute('data-inspo')];
    if (!d) return;
    var card = document.createElement('figure');
    card.className = 'inspo-card';
    var img;
    if (d.video) {
      img = document.createElement('video');
      img.src = d.video; img.poster = d.poster;
      img.muted = true; img.loop = true; img.playsInline = true;
      img.setAttribute('aria-label', d.alt);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) img.autoplay = true;
    } else {
      img = document.createElement('img');
      img.src = d.src; img.alt = d.alt;
    }
    img.width = d.w; img.height = d.h;
    var cap = document.createElement('figcaption');
    cap.textContent = d.cap;
    card.appendChild(img);
    card.appendChild(cap);
    // Same area for every piece: tall posters get narrower, wide pieces wider.
    var artW = Math.round(Math.min(440, Math.max(230, Math.sqrt(108000 * d.w / d.h))));
    card.style.setProperty('--art-w', artW + 'px');
    document.body.appendChild(card);

    // Under the name, or above it when there's no room; 16px inside the screen.
    var r = el.getBoundingClientRect();
    var w = card.offsetWidth, h = card.offsetHeight;
    var left = Math.min(Math.max(16, r.left), window.innerWidth - w - 16);
    var top = r.bottom + 12;
    if (top + h > window.innerHeight - 16 && r.top - h - 12 > 16) top = r.top - h - 12;
    card.style.left = (left + window.scrollX) + 'px';
    card.style.top = (top + window.scrollY) + 'px';

    el.setAttribute('aria-expanded', 'true');
    open = { el: el, card: card };
    requestAnimationFrame(function () { card.classList.add('is-in'); });
  }

  // A tap also fires emulated mouse and focus events right before the click,
  // which used to open the card and then let the click close it again. So
  // hover only listens to a real mouse, and a tap simply toggles.
  var lastPointer = 'mouse';
  document.querySelectorAll('[data-inspo]').forEach(function (el) {
    el.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; });
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(el); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') timer = setTimeout(close, 120); });
    el.addEventListener('focus', function () { if (el.matches(':focus-visible')) show(el); });
    el.addEventListener('blur', function () { if (lastPointer === 'mouse') close(); });
    el.addEventListener('click', function () {
      if (lastPointer === 'mouse') { show(el); lastPointer = 'mouse'; return; }
      open && open.el === el ? close() : show(el);
      lastPointer = 'mouse';
    });
  });
  // Tapping anywhere else closes it.
  document.addEventListener('pointerdown', function (e) {
    if (open && !e.target.closest('[data-inspo]') && !open.card.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  // Phones fire resize when the address bar slides while scrolling; only a
  // real width change should close the card.
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth !== lastW) { lastW = window.innerWidth; close(); }
  });
})();
