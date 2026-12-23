/* ============================================
   PRESENT MODE
   Press Present (or P) on a project page. The deck is built from the page as
   it is right now, so editing a page edits its deck. Nothing is written new:
   it only picks from what the page already says and shows.

   How it picks, so the deck tells the story instead of reading the page:
   - Opening: the project name, then the hero picture with the premise and
     the reality, one at a time.
   - The story: the first sentence of each "How it went" paragraph, revealed
     one at a time. The TL;DR is left out; it repeats the story.
   - Each later section: its pictures, each with the line that explains it
     (the first sentence of the paragraph next to it). A section heading is
     never a slide of its own; it labels the section's pictures. Pictures with
     no line are extras, two at most per section.
   - Branding sections (type, logos, brand photos) are left out: worth having
     on the page, but not what a product design audience is there for.
   - Last, the live product, if the page links one. One project per deck:
     to present another, open its page.

   Keys: → / Space next, ← back, G all slides, F full screen,
   L open the live product, T restart the timer, Esc close.
   ============================================ */
(function () {
  'use strict';

  var MINUTES_PER_PROJECT = 5;
  var EXTRA_PICTURES = 3;
  var STEPS_PER_PICTURE = 2;
  var LINES_PER_SLIDE = 2;
  var DETAIL_MAX = 360; // characters of supporting text under a line
  var CLONE_WIDTH = 1032; // the project page content column
  var STORY_TEXT = 'h2, p.pp-h2, p.pp-lede, p.pp-body, .pp-tldr';

  // ---------------------------------------------------------------------
  // Reading a page

  function text(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function sentences(t) { return t.split(/(?<=[.!?]["”’)]*)\s+(?=[A-Z0-9“"‘(])/); }

  // Split a paragraph into what goes on a slide: a headline (the point) and a
  // smaller detail under it (the context to talk from). Only the page's own
  // words, in its own order; the end of a long paragraph is left out.
  // - A short first sentence is usually setup ("The tester suggested graying
  //   out everything else."), so the headline takes the next one too.
  // - One long sentence with a colon breaks at the colon: the headline is the
  //   part before it, the detail the rest of that sentence.
  // - A first sentence too long for a headline and with no colon is
  //   background; the next sentence, if short, is the headline, and the long
  //   one becomes the detail ("I spent nearly four years there as a lead
  //   designer…" over "The Defense Digital Service (DDS), part of…").
  function splitPara(t) {
    var parts = sentences(t);
    var head = parts[0];
    var i = 1;
    if (head.length < 70 && parts[1] && (head + ' ' + parts[1]).length <= 170) { head += ' ' + parts[1]; i = 2; }
    var rest = parts.slice(i);
    var colon = head.indexOf(': ');
    if (head.length > 150 && colon > 30) {
      rest.unshift(head.slice(colon + 2));
      head = head.slice(0, colon + 1);
    } else if (head.length > 170 && rest[0] && rest[0].length <= 170) {
      var background = head;
      head = rest.shift();
      rest.unshift(background);
    }
    var detail = '';
    for (var j = 0; j < rest.length; j++) {
      var next = detail ? detail + ' ' + rest[j] : rest[j];
      // Always keep one sentence of context if it isn't huge.
      if (next.length > DETAIL_MAX && (detail || rest[j].length > DETAIL_MAX + 80)) break;
      detail = next;
    }
    return { head: head, detail: detail };
  }

  function hasPictures(el) { return !!el.querySelector('img.pp-img, video, img.pp-brand__logo'); }

  function isVisual(el) {
    if (el.matches('.pp-panel, .pp-brand__panel, .pp-row--many, .pp-row--pair')) return true;
    if (el.matches('img.pp-img, video, figure')) return true;
    if (el.querySelector(STORY_TEXT)) return false;
    return hasPictures(el) || !!el.querySelector('.pp-text');
  }

  // Walk the article in reading order and collect small pieces ("atoms").
  // Paragraphs that follow one label are one text atom with several lines.
  function collect(root) {
    var atoms = [];
    var label = null;

    function addText(t, isStatement) {
      var last = atoms[atoms.length - 1];
      if (!label && last && last.type === 'text' && !last.statement && !isStatement) last.lines.push(t);
      else atoms.push({ type: 'text', label: label, lines: [t], statement: !!isStatement });
      label = null;
    }

    (function walk(el) {
      Array.prototype.forEach.call(el.children, function (c) {
        if (c.matches('h1, .pp-meta, .pp-next, .pp-tldr, .pp-brand, script, style')) return;
        if (c.matches('p.pp-label')) { label = text(c); return; }
        if (c.tagName === 'H2') { atoms.push({ type: 'heading', text: text(c) }); label = null; return; }
        if (c.matches('p.pp-h2')) { addText(splitPara(text(c)), true); return; }
        if (c.matches('p.pp-lede, p.pp-body')) {
          // A paragraph with a link is an aside pointing somewhere else; it reads
          // wrong without the link, so it isn't a slide line.
          if (c.querySelector('a')) { label = null; return; }
          addText(splitPara(text(c)));
          return;
        }
        if (c.children.length && !isVisual(c)) { walk(c); return; }
        if (isVisual(c)) atoms.push({ type: 'visual', node: c });
      });
    }(root));

    return atoms;
  }

  // Split atoms into sections at each heading. Section 0 is anything before
  // the first heading (usually the hero picture).
  function sections(atoms) {
    var out = [{ heading: null, atoms: [] }];
    atoms.forEach(function (a) {
      if (a.type === 'heading') out.push({ heading: a.text, atoms: [] });
      else out[out.length - 1].atoms.push(a);
    });
    return out;
  }

  function step(label, line) { return { label: label, text: line.head, detail: line.detail || '' }; }

  // Pair each picture with the line that explains it. A paragraph right before
  // a picture introduces it; one right after a picture that has a single line
  // is the second beat (problem, then fix). Lines with no picture nearby become
  // a text slide, revealed one line at a time.
  function sectionSlides(sec) {
    var slides = [];
    var pending = [];
    var lastAtom = null;

    function flush() {
      if (!pending.length) return;
      var lines = [];
      pending.forEach(function (t) {
        t.lines.forEach(function (l, i) { lines.push(step(i === 0 ? t.label : null, l)); });
      });
      // Two points per slide; more points make more slides, nothing is dropped.
      for (var k = 0; k < lines.length; k += LINES_PER_SLIDE) {
        var chunk = lines.slice(k, k + LINES_PER_SLIDE);
        var prevLines = slides[slides.length - 1];
        // A lone short closing line ("It's live at adaptiveshop.ai…") joins the
        // slide before it rather than standing alone.
        if (chunk.length === 1 && !chunk[0].detail && k > 0 && prevLines && prevLines.kind === 'lines') prevLines.steps.push(chunk[0]);
        else slides.push({ kind: 'lines', steps: chunk, heading: sec.heading });
      }
      pending = [];
    }

    sec.atoms.forEach(function (a, idx) {
      if (a.type === 'text') {
        var prev = slides[slides.length - 1];
        var after = sec.atoms[idx + 1];
        // Right after a picture and followed by more text, a paragraph is the
        // picture's second beat (problem, then fix). Followed by a picture, it
        // introduces that picture instead.
        if (lastAtom && lastAtom.type === 'visual' && prev && prev.kind === 'picture' &&
            prev.steps.length === 1 && !(after && after.type === 'visual')) {
          prev.steps.push(step(a.label, a.lines[0]));
        } else {
          pending.push(a);
        }
      } else if (a.type === 'visual') {
        var steps = [];
        var lineCount = pending.reduce(function (n, t) { return n + t.lines.length; }, 0);
        if (pending.length && lineCount <= STEPS_PER_PICTURE) {
          pending.forEach(function (t) { t.lines.forEach(function (l, i) { steps.push(step(i === 0 ? t.label : null, l)); }); });
          pending = [];
        } else {
          flush();
        }
        slides.push({ kind: 'picture', node: a.node, steps: steps, heading: sec.heading });
      }
      lastAtom = a;
    });
    flush();

    // A section that opens on a picture with no line of its own uses its
    // heading as the line, so the heading is said once, over its picture.
    if (slides[0] && slides[0].kind === 'picture' && !slides[0].steps.length && sec.heading) slides[0].showHeading = true;

    // Every picture with a line is a point, so it stays. Pictures with no line
    // are extras: keep two when nothing else in the section has a line, one
    // otherwise, picked evenly.
    var pics = slides.filter(function (s) { return s.kind === 'picture'; });
    var lined = pics.filter(function (s) { return s.steps.length || s.showHeading; });
    var extras = pics.filter(function (s) { return lined.indexOf(s) < 0; });
    // A section with no words is shown by its pictures, so it keeps three.
    var wordless = lined.length === 1 && lined[0].showHeading;
    var room = wordless ? EXTRA_PICTURES - 1 : 1;
    var keepExtras = [];
    for (var i = 0; i < room && i < extras.length; i++) {
      keepExtras.push(extras[Math.round(i * (extras.length - 1) / Math.max(1, room - 1))]);
    }
    slides = slides.filter(function (s) { return s.kind !== 'picture' || lined.indexOf(s) >= 0 || keepExtras.indexOf(s) >= 0; });
    return slides;
  }

  // Read one project page (this one, or a fetched one) into a deck.
  function readProject(doc, pageUrl) {
    var article = doc.querySelector('.pp-main article');
    if (!article) return null;

    var h1 = article.querySelector('h1');
    var name = h1 ? text(h1.childNodes[0]) || text(h1) : doc.title;
    var meta = [];
    var live = null;
    Array.prototype.forEach.call(article.querySelectorAll('.pp-meta > div'), function (d) {
      var l = d.querySelector('.pp-label');
      var v = d.querySelector('.pp-value');
      if (!l || !v) return;
      var value = text(v).replace(/[↗︎\s]+$/, '');
      meta.push({ label: text(l), value: value });
      if (v.tagName === 'A' && /^https?:/.test(v.getAttribute('href')) && !live) {
        live = { href: v.getAttribute('href'), label: text(l), name: value };
      }
    });

    var secs = sections(collect(article));
    var slides = [{ kind: 'title', html: h1 ? h1.innerHTML : name, meta: meta }];

    // Opening: the hero picture carries the premise and the reality.
    var hero = secs[0].atoms.filter(function (a) { return a.type === 'visual'; })[0];
    // Words before the first heading (an intro, as on American Apparel) open the deck.
    var intro = secs[0].atoms.filter(function (a) { return a.type === 'text'; });
    if (intro.length) slides = slides.concat(sectionSlides({ heading: null, atoms: intro }));
    var story = secs[1] || { heading: null, atoms: [] };
    var statements = story.atoms.filter(function (a) { return a.statement; });
    if (hero) {
      slides.push({
        kind: 'picture', node: hero.node, heading: null,
        steps: statements.slice(0, 2).map(function (s) { return step(s.label, s.lines[0]); })
      });
      story = { heading: story.heading, atoms: story.atoms.filter(function (a) { return !a.statement; }) };
    }
    if (secs[1]) slides = slides.concat(sectionSlides(story));

    secs.slice(2).forEach(function (sec) { slides = slides.concat(sectionSlides(sec)); });

    if (live) slides.push({ kind: 'live', live: live, heading: null });

    slides.forEach(function (s) { s.step = 0; s.steps = s.steps || []; });
    return { name: name, url: pageUrl, slides: slides, live: live };
  }

  // ---------------------------------------------------------------------
  // Drawing slides

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function kicker(t) { return t ? '<p class="pp-slide__kicker">' + esc(t) + '</p>' : ''; }

  function cloneVisual(node) {
    var clone = document.importNode(node, true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    clone.querySelectorAll('img').forEach(function (img) {
      img.loading = 'eager';
      img.removeAttribute('tabindex');
      img.removeAttribute('role');
    });
    clone.querySelectorAll('video').forEach(function (v) {
      if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
    });
    return clone;
  }

  function render(slide, project) {
    var s = el('section', 'pp-slide pp-slide--' + slide.kind);
    s.setAttribute('aria-roledescription', 'slide');
    var inner = el('div', 'pp-slide__inner');

    if (slide.kind === 'title') {
      inner.innerHTML = '<h2 class="pp-slide__title">' + slide.html + '</h2>' +
        '<div class="pp-slide__meta">' + slide.meta.map(function (m) {
          return '<div><p class="pp-label">' + esc(m.label) + '</p><p class="pp-value">' + esc(m.value) + '</p></div>';
        }).join('') + '</div>';
    } else if (slide.kind === 'lines') {
      inner.innerHTML = (slide.steps[0] && slide.steps[0].label ? '' : kicker(slide.heading)) + '<div class="pp-slide__points">' + slide.steps.map(function (st) {
        return '<div class="pp-slide__point">' + (st.label ? '<p class="pp-label">' + esc(st.label) + '</p>' : '') +
          '<p class="pp-slide__line">' + esc(st.text) + '</p>' +
          (st.detail ? '<p class="pp-slide__detail">' + esc(st.detail) + '</p>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (slide.kind === 'live') {
      inner.innerHTML = kicker('See it live') +
        '<h2 class="pp-slide__chapter">' + esc(slide.live.name) + '</h2>' +
        '<div class="pp-slide__actions"><a class="pp-present__pill" href="' + esc(slide.live.href) + '" target="_blank" rel="noopener">Open ' + esc(slide.live.name) + ' <span aria-hidden="true">&#8599;&#65038;</span></a>' +
        '<button type="button" class="pp-present__pill pp-present__pill--light" data-close>Finish</button></div>' +
        '<p class="pp-slide__hint">Opens in a new tab. Come back to this tab and the deck is where you left it. Press L from any slide.</p>';
    } else if (slide.kind === 'picture') {
      // The words above the picture: each step in turn, or the section heading
      // when the picture has no line of its own.
      var words = slide.steps.length ? slide.steps
        : (slide.showHeading ? [step(null, { head: slide.heading })] : []);
      if (words.length) {
        var block = el('div', 'pp-slide__text');
        words.forEach(function (st, i) {
          var item = el('div', 'pp-slide__step' + (i === 0 ? ' is-now' : ''));
          item.innerHTML = (st.label ? '<p class="pp-label">' + esc(st.label) + '</p>' : '') +
            '<p class="pp-slide__line pp-slide__line--caption">' + esc(st.text) + '</p>' +
            (st.detail ? '<p class="pp-slide__detail">' + esc(st.detail) + '</p>' : '');
          block.appendChild(item);
        });
        inner.appendChild(block);
        slide.textBlock = block;
      }
      var wrap = el('div', 'pp-slide__clone');
      wrap.appendChild(cloneVisual(slide.node));
      var fit = el('div', 'pp-slide__fit');
      fit.appendChild(wrap);
      inner.appendChild(fit);
      slide.fit = fit;
      slide.wrap = wrap;
    }

    s.appendChild(inner);
    slide.el = s;
    return s;
  }

  // Scale a cloned panel to fill what's left of the slide under its line.
  // Very tall walls of pictures keep a readable size and scroll instead.
  function layoutPicture(slide) {
    if (!slide.fit) return;
    var s = slide.el;
    var cs = getComputedStyle(s);
    var availW = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var fullH = s.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var w = CLONE_WIDTH;
    var h = slide.wrap.scrollHeight || 1;

    function fitTo(textW) {
      var textH = 0;
      if (slide.textBlock) {
        slide.textBlock.style.width = textW + 'px';
        textH = slide.textBlock.offsetHeight + 32;
      }
      var availH = fullH - textH;
      var byWidth = Math.min(availW / w, 1.5);
      var scale = Math.min(byWidth, availH / h);
      var tall = h * byWidth > availH * 1.6;
      if (tall) scale = Math.min(availW / w, 1.15);
      return { scale: scale, tall: tall };
    }

    // Line the text up with the picture's left edge: size the picture, then
    // set the text to the picture's width, then size the picture again.
    var r = fitTo(Math.min(availW, 920));
    r = fitTo(Math.max(Math.min(availW, 560), Math.round(w * r.scale)));

    if (r.tall) {
      s.classList.add('pp-slide--tall');
      var inner = s.querySelector('.pp-slide__inner');
      if (!inner.parentNode.classList.contains('pp-slide__scroll')) {
        var scroller = el('div', 'pp-slide__scroll');
        s.insertBefore(scroller, inner);
        scroller.appendChild(inner);
      }
    }
    slide.wrap.style.transform = 'scale(' + r.scale + ')';
    slide.fit.style.width = Math.round(w * r.scale) + 'px';
    slide.fit.style.height = Math.round(h * r.scale) + 'px';
  }

  // Show the current step: on pictures the line swaps, on text slides earlier
  // lines stay but go gray and later ones are hidden until you reach them.
  function showStep(slide) {
    var items = slide.el.querySelectorAll('.pp-slide__step, .pp-slide__point');
    Array.prototype.forEach.call(items, function (it, i) {
      it.classList.toggle('is-now', i === slide.step);
      it.classList.toggle('is-past', i < slide.step);
      it.classList.toggle('is-later', i > slide.step);
    });
  }

  // ---------------------------------------------------------------------
  // The deck

  var deck = null;

  function open() {
    if (deck) return;
    var project = readProject(document, location.href);
    if (!project) return;

    var root = el('div', 'pp-present');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Presentation');
    root.innerHTML =
      '<div class="pp-present__stage" aria-live="polite"></div>' +
      '<div class="pp-present__grid" aria-label="All slides"><div class="pp-present__cards"></div></div>' +
      '<div class="pp-present__bar">' +
        '<div class="pp-present__progress" aria-hidden="true"><span></span></div>' +
        '<div><span class="pp-present__where"></span></div>' +
        '<div>' +
          '<span class="pp-present__count"></span>' +
          '<button type="button" class="pp-present__btn pp-present__time" title="Time on this project. Click or press T to restart." aria-label="Timer, click to restart">0:00</button>' +
          '<button type="button" class="pp-present__btn" data-grid aria-label="All slides (G)">All slides</button>' +
          '<button type="button" class="pp-present__btn" data-full aria-label="Full screen (F)">Full screen</button>' +
          '<button type="button" class="pp-present__btn" data-close aria-label="Close presentation (Esc)">Close</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(root);
    document.body.classList.add('pp-presenting');

    deck = {
      root: root,
      stage: root.querySelector('.pp-present__stage'),
      slides: [],
      projects: [],
      index: 0,
      timerStart: Date.now(),
      timerProject: project,
      returnFocus: document.activeElement
    };

    addProject(project);

    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', relayout);
    deck.tick = setInterval(updateTimer, 1000);

    document.addEventListener('fullscreenchange', onFullscreen);
    if (!root.requestFullscreen) root.querySelector('[data-full]').hidden = true;

    go(0);
    relayout();
  }

  function addProject(project) {
    deck.projects.push(project);
    project.slides.forEach(function (slide) {
      slide.project = project;
      deck.stage.appendChild(render(slide, project));
      deck.slides.push(slide);
      showStep(slide);
    });
    // Images inside cloned panels may finish loading after the first layout.
    deck.stage.querySelectorAll('.pp-slide__clone img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', relayout, { once: true });
    });
  }

  function close() {
    if (!deck) return;
    clearInterval(deck.tick);
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('fullscreenchange', onFullscreen);
    window.removeEventListener('resize', relayout);
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    deck.root.remove();
    document.body.classList.remove('pp-presenting');
    if (deck.returnFocus && deck.returnFocus.focus) deck.returnFocus.focus();
    deck = null;
  }

  function relayout() {
    if (!deck) return;
    deck.slides.forEach(layoutPicture);
  }

  function go(i, atEnd) {
    if (!deck) return;
    i = Math.max(0, Math.min(deck.slides.length - 1, i));
    var prev = deck.slides[deck.index];
    if (prev && prev.el) {
      prev.el.classList.remove('is-on');
      prev.el.querySelectorAll('video').forEach(function (v) { v.pause(); });
    }
    deck.index = i;
    var slide = deck.slides[i];
    // Going back lands on a slide fully revealed; going forward starts it fresh.
    slide.step = atEnd ? Math.max(0, slide.steps.length - 1) : 0;
    showStep(slide);
    slide.el.classList.add('is-on');
    slide.el.querySelectorAll('video').forEach(function (v) { var p = v.play(); if (p) p.catch(function () {}); });
    var scroller = slide.el.querySelector('.pp-slide__scroll');
    if (scroller) scroller.scrollTop = 0;

    if (deck.timerProject !== slide.project) {
      deck.timerProject = slide.project;
      deck.timerStart = Date.now();
    }

    // Count within the current project, so "4 / 18" means this project.
    var own = deck.slides.filter(function (s) { return s.project === slide.project; });
    var pos = own.indexOf(slide);
    deck.root.querySelector('.pp-present__count').textContent = (pos + 1) + ' / ' + own.length;
    deck.root.querySelector('.pp-present__progress > span').style.width = ((pos + 1) / own.length * 100) + '%';
    deck.root.querySelector('.pp-present__where').textContent = slide.project.name + (slide.heading ? ' / ' + slide.heading : '');
    updateTimer();
  }

  function updateTimer() {
    if (!deck) return;
    var secs = Math.floor((Date.now() - deck.timerStart) / 1000);
    var t = deck.root.querySelector('.pp-present__time');
    t.textContent = Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2);
    t.classList.toggle('is-over', secs >= MINUTES_PER_PROJECT * 60);
  }

  function next() {
    var slide = deck.slides[deck.index];
    if (slide.step < slide.steps.length - 1) { slide.step++; showStep(slide); return; }
    go(deck.index + 1);
  }

  function back() {
    var slide = deck.slides[deck.index];
    if (slide.step > 0) { slide.step--; showStep(slide); return; }
    go(deck.index - 1, true);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else if (deck.root.requestFullscreen) deck.root.requestFullscreen().catch(function () {});
  }

  function onFullscreen() {
    if (!deck) return;
    deck.root.querySelector('[data-full]').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    relayout();
  }

  function openLive() {
    var live = deck.slides[deck.index].project.live;
    if (live) window.open(live.href, '_blank', 'noopener');
  }

  function toggleGrid(on) {
    var root = deck.root;
    var show = on == null ? !root.classList.contains('is-grid') : on;
    root.classList.toggle('is-grid', show);
    if (!show) return;
    var cards = root.querySelector('.pp-present__cards');
    cards.innerHTML = '';
    var lastProject = null;
    deck.slides.forEach(function (slide, i) {
      if (slide.project !== lastProject && deck.projects.length > 1) {
        cards.appendChild(el('p', 'pp-label pp-present__group', esc(slide.project.name)));
      }
      lastProject = slide.project;
      var card = el('button', 'pp-present__card' + (i === deck.index ? ' is-current' : ''));
      card.type = 'button';
      card.dataset.goto = i;
      var thumb = el('span', 'pp-present__thumb');
      var img = slide.node && slide.node.querySelector('img');
      if (slide.kind === 'picture' && img) {
        var t = el('img');
        t.src = img.currentSrc || img.getAttribute('src');
        t.alt = '';
        thumb.appendChild(t);
      } else {
        var words = slide.kind === 'title' ? slide.project.name
          : slide.kind === 'live' ? 'See it live: ' + slide.live.name
          : slide.steps.length ? slide.steps[0].text : '';
        thumb.appendChild(el('p', '', esc(words)));
      }
      card.appendChild(thumb);
      var cap = slide.steps.length ? slide.steps[0].text : slide.heading || (slide.kind === 'title' ? 'Title' : '');
      card.appendChild(el('span', 'pp-label', '<span>' + (i + 1) + '</span><span class="pp-present__cardcap">' + esc(slide.kind === 'picture' ? cap : slide.heading || '') + '</span>'));
      cards.appendChild(card);
    });
    var current = cards.querySelector('.is-current');
    if (current) { current.focus(); current.scrollIntoView({ block: 'center' }); }
  }

  function onClick(e) {
    var t = e.target;
    if (t.closest('[data-close]')) { close(); return; }
    if (t.closest('[data-grid]')) { toggleGrid(); return; }
    if (t.closest('[data-full]')) { toggleFullscreen(); return; }
    if (t.closest('.pp-present__time')) { deck.timerStart = Date.now(); updateTimer(); return; }
    var card = t.closest('[data-goto]');
    if (card) { toggleGrid(false); go(+card.dataset.goto); return; }
    if (t.closest('a, button, .pp-present__bar, .pp-present__grid')) return;
    // Click the left third to go back, anywhere else to go forward.
    if (e.clientX < window.innerWidth / 3) back(); else next();
  }

  function onKey(e) {
    if (!deck || e.metaKey || e.ctrlKey || e.altKey) return;
    var grid = deck.root.classList.contains('is-grid');
    var k = e.key;
    var handled = true;
    if (k === 'Escape') { if (grid) toggleGrid(false); else close(); }
    else if (grid && k !== 'g' && k !== 'G') handled = false;
    else if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') back();
    else if (k === 'Home') go(0);
    else if (k === 'End') go(deck.slides.length - 1);
    else if (k === 'g' || k === 'G') toggleGrid();
    else if (k === 'l' || k === 'L') openLive();
    else if (k === 'f' || k === 'F') toggleFullscreen();
    else if (k === 't' || k === 'T') { deck.timerStart = Date.now(); updateTimer(); }
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }

  // ---------------------------------------------------------------------
  // Entry points: the Present button, the P key, and ?present in the URL.

  window.ppPresent = { open: open, close: close, read: function (doc, url) { return readProject(doc || document, url || location.href); } };

  var nav = document.querySelector('.pp .site-nav');
  if (nav && document.querySelector('.pp-main article')) {
    var btn = el('button', 'pp-present-open', 'Present');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Present this project as slides (P)');
    btn.addEventListener('click', open);
    nav.appendChild(btn);
  }

  document.addEventListener('keydown', function (e) {
    if (deck || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.key === 'p' || e.key === 'P') && !e.target.closest('input, textarea, [contenteditable]') &&
        !document.querySelector('.project-lightbox[aria-hidden="false"]')) {
      e.preventDefault();
      open();
    }
  });

  if (/[?&]present\b/.test(location.search)) open();
}());
