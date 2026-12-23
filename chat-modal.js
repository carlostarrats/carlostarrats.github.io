/* "Ask my AI": a nav button on every page that opens the Carlos LLM chat
   as a phone in the middle of the screen, over white fading into the nav dot's color, which changes slowly. */
(function () {
  var nav = document.querySelector('.site-nav');
  if (!nav) return;

  var scriptSrc = (document.currentScript && document.currentScript.src) || location.href;
  function asset(path) { return new URL(path, scriptSrc).href; }

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = asset('chat-modal.css?v=20261222-project');
  document.head.appendChild(css);

  var PROXY_URL = 'https://carlos-chat-proxy.vercel.app/api/chat';

  /* The dot moves through four colors, each held about 8 seconds and blended
     over 2 (the blend is in the CSS). The chat background follows it, and
     each new answer keeps the color the dot was on when it arrived.
     Reduced motion stays on green. */
  var COLORS = ['#2FC15E', '#4DA8FF', '#BE80FE', '#F37F04'];
  // Deeper versions of the same four for the light (white) chat on phones,
  // each at least 4.5:1 on white so the answers stay readable.
  var COLORS_LIGHT = ['#1A8040', '#1F6FD1', '#8A4FE0', '#B65A00'];
  var colorIndex = 0;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(function () {
      colorIndex = (colorIndex + 1) % COLORS.length;
      document.documentElement.style.setProperty('--ask-color', COLORS[colorIndex]);
    }, 10000);
  }
  var GENERAL_STARTERS = [
    'Tell me about your time at DDS',
    'What’s your design philosophy?',
    'How do you use AI in your work?',
    'What makes a great designer?'
  ];

  /* On a project page the chat opens on that project: a one-line greeting
     naming it (a short name where the full one would wrap), three questions about it, then one general question so it's
     never a dead end. Keyed by the page's file name in projects/. */
  var PROJECTS = {
    'adaptiveshop': { title: 'Ask me about the shop.', starters: [
      'Why start with the storefront?',
      'What did the stuck tester change?',
      'What’s next for it?'] },
    'dds': { title: 'Ask me about DDS.', starters: [
      'What was discovery on bases like?',
      'What’s it like designing in government?',
      'What did DDS teach you?'] },
    'eloquii': { title: 'Ask me about Eloquii.', starters: [
      'Why wasn’t the hardest sale a dress?',
      'How did you win over the new CTO?',
      'Why replace the checkout?'] },
    'control': { title: 'Ask me about Control.', starters: [
      'Why run AI entirely on the phone?',
      'What did you have to cut?',
      'What would you change now?'] },
    'surface-camera': { title: 'Ask me about Surface.', starters: [
      'Why build a film camera?',
      'How did you rebuild the film looks?',
      'How is it different from a filter app?'] },
    'lineform': { title: 'Ask me about Lineform.', starters: [
      'Why build your own Markdown app?',
      'How did dyslexic readers shape it?',
      'Why borrow from Apple Books?'] },
    'rankbee': { title: 'Ask me about RankBee.', starters: [
      'What makes the data hard to design?',
      'How do you advise without user data?',
      'How has AI changed the work?'] },
    'loca': { title: 'Ask me about LoCA.', starters: [
      'How does buying off the wall work?',
      'How do you design for a tiny budget?',
      'Where does the logo come from?'] },
    'frank': { title: 'Ask me about Frank.', starters: [
      'Why did you build Frank?',
      'Why keep everything local?',
      'What would you cut now?'] },
    'kikoff': { title: 'Ask me about Kikoff.', starters: [
      'Why were people dropping off?',
      'How did the weekly testing work?',
      'Why was it paused?'] },
    'american-apparel': { title: 'Ask me about AA.', starters: [
      'What was the in-house team like?',
      'What did American Apparel teach you?',
      'What kind of work did you make?'] }
  };
  var slugMatch = location.pathname.match(/\/projects\/([a-z0-9-]+?)(?:\.html)?\/?$/);
  var project = slugMatch && PROJECTS[slugMatch[1]];
  var STARTERS = project
    ? project.starters.concat('What’s your design philosophy?')
    : GENERAL_STARTERS;

  /* The page's own text goes with each question on a project page, so the
     answers can go as deep as the page does. The chat server caps it at 10,000
     characters. */
  function pageText() {
    if (!project) return '';
    var main = document.querySelector('main');
    if (!main) return '';
    return main.innerText.replace(/\n{3,}/g, '\n\n').trim().slice(0, 9500);
  }

  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ask-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = '<span class="ask-trigger__dot" aria-hidden="true"></span>Ask my AI';
  nav.appendChild(trigger);

  var overlay = document.createElement('div');
  overlay.className = 'ask-overlay';
  overlay.hidden = true;
  // The dialog is the whole overlay, so the close button (outside the phone)
  // is inside the modal for screen readers too.
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Chat with Carlos’s AI');
  overlay.innerHTML = [
    '<button class="ask-close" type="button" aria-label="Close chat">',
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    '</button>',
    '<div class="ask-phone">',
      '<div class="ask-screen">',
        '<div class="ask-island" aria-hidden="true"></div>',
        '<div class="ask-header">',
          '<img class="ask-header__avatar" src="' + asset('images/carlos-avatar-about.jpg') + '" alt="">',
          '<div class="ask-header__name">Carlos LLM<span>Answers from my portfolio</span></div>',
          '<button class="ask-reset" type="button" aria-label="Start over">',
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
          '</button>',
        '</div>',
        '<div class="ask-messages" role="log" aria-live="polite"></div>',
        '<form class="ask-input">',
          '<input type="text" placeholder="Ask me anything" aria-label="Type a message" maxlength="500" autocomplete="off">',
          '<button type="submit" aria-label="Send message" disabled>',
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
          '</button>',
        '</form>',
      '</div>',
    '</div>'
  ].join('');
  document.body.appendChild(overlay);

  var phone = overlay.querySelector('.ask-phone');
  var messagesEl = overlay.querySelector('.ask-messages');
  var form = overlay.querySelector('.ask-input');
  var input = form.querySelector('input');
  var sendButton = form.querySelector('button');
  var closeButton = overlay.querySelector('.ask-close');
  var messages = [];
  var isLoading = false;
  var lastFocus = null;

  function renderWelcome() {
    messagesEl.innerHTML = '';
    var welcome = document.createElement('div');
    welcome.className = 'ask-welcome';
    var title = document.createElement('p');
    title.className = project ? 'ask-welcome__title ask-welcome__title--project' : 'ask-welcome__title';
    title.textContent = project ? project.title : 'Hey, ask away.';
    var hint = document.createElement('p');
    hint.className = 'ask-welcome__hint';
    hint.textContent = project ? 'Anything about it, or try one of these:' : 'Ask me anything or try one of these:';
    welcome.appendChild(title);
    welcome.appendChild(hint);
    var list = document.createElement('div');
    list.className = 'ask-starters';
    STARTERS.forEach(function (text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ask-starter';
      b.textContent = text;
      b.addEventListener('click', function () { send(text); });
      list.appendChild(b);
    });
    welcome.appendChild(list);
    messagesEl.appendChild(welcome);
  }

  function addMessage(role, text) {
    var el = document.createElement('div');
    el.className = 'ask-msg ask-msg--' + role;
    el.textContent = text;
    if (role === 'bot' && text) {
      el.style.setProperty('--msg-color', COLORS[colorIndex]);
      el.style.setProperty('--msg-color-light', COLORS_LIGHT[colorIndex]);
    }
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
  }

  /* Never a dead end: a reply that ends with "Try asking: …" lines (the prompt
     asks for one to three when the chat can't answer) shows each question as
     a button, and an empty reply or an error offers two starters that haven't
     been asked. */
  var SUGGEST_LINE = /^\s*[-*]?\s*Try asking:\s*(.+?)\s*$/i;

  function splitSuggestions(reply) {
    var lines = reply.replace(/\s+$/, '').split('\n');
    var found = [];
    while (lines.length) {
      var m = lines[lines.length - 1].match(SUGGEST_LINE);
      if (!m) break;
      found.unshift(m[1].replace(/^["“]|["”]$/g, ''));
      lines.pop();
    }
    return { text: lines.join('\n').trim(), questions: found.slice(0, 3) };
  }

  function addSuggestions(list) {
    if (!list.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'ask-starters ask-suggest';
    list.forEach(function (text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ask-starter';
      b.textContent = text;
      b.addEventListener('click', function () { send(text); });
      wrap.appendChild(b);
    });
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function unaskedStarters(count) {
    var asked = messages.map(function (m) { return m.content; });
    return STARTERS.filter(function (q) { return asked.indexOf(q) === -1; }).slice(0, count);
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || isLoading) return;
    var welcome = messagesEl.querySelector('.ask-welcome');
    if (welcome) welcome.remove();
    [].forEach.call(messagesEl.querySelectorAll('.ask-suggest'), function (el) { el.remove(); });
    messages.push({ role: 'user', content: text });
    addMessage('user', text);
    input.value = '';
    sendButton.disabled = true;
    isLoading = true;
    var typing = addMessage('bot', '');
    typing.innerHTML = '<span class="ask-typing"><span></span><span></span><span></span></span>';

    fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify(project ? { messages: messages, pageContext: pageText() } : { messages: messages })
    })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status === 429 ? 'Slow down a bit, try again in a minute.' : 'Something went wrong. Try again.');
        return res.json();
      })
      .then(function (data) {
        typing.remove();
        if (!data.response) {
          addMessage('bot', 'Hmm, I don’t have an answer for that one. Try one of these:');
          messages.pop();
          addSuggestions(unaskedStarters(2));
          return;
        }
        var reply = data.response;
        var parts = splitSuggestions(reply);
        messages.push({ role: 'assistant', content: reply });
        if (parts.text) addMessage('bot', parts.text);
        addSuggestions(parts.questions);
      })
      .catch(function (err) {
        typing.remove();
        messages.pop();
        addMessage('error', err.message || 'Something went wrong. Try again.');
        addSuggestions(unaskedStarters(2));
      })
      .finally(function () {
        isLoading = false;
        sendButton.disabled = !input.value.trim();
      });
  }

  // iOS still scrolls the page behind an overflow:hidden root, so the page is
  // pinned in place while the chat is open and put back where it was after.
  var lockedY = 0;
  function lockPage() {
    lockedY = window.scrollY;
    var b = document.body.style;
    b.position = 'fixed'; b.top = -lockedY + 'px'; b.left = '0'; b.right = '0';
  }
  function unlockPage() {
    var b = document.body.style;
    b.position = ''; b.top = ''; b.left = ''; b.right = '';
    window.scrollTo({ top: lockedY, left: 0, behavior: 'instant' });
  }

  // Phones: fit the chat to what the keyboard leaves visible.
  var vv = window.visualViewport;
  function fitViewport() {
    if (!vv || overlay.hidden) return;
    overlay.style.setProperty('--ask-vh', vv.height + 'px');
    overlay.style.top = vv.offsetTop + 'px';
  }
  if (vv) {
    vv.addEventListener('resize', fitViewport);
    vv.addEventListener('scroll', fitViewport);
  }

  function open() {
    lastFocus = document.activeElement;
    lockPage();
    overlay.hidden = false;
    fitViewport();
    document.documentElement.classList.add('ask-open');
    requestAnimationFrame(function () {
      overlay.classList.add('is-open');
      input.focus({ preventScroll: true });
    });
  }

  function close() {
    overlay.classList.remove('is-open');
    document.documentElement.classList.remove('ask-open');
    unlockPage();
    setTimeout(function () { if (!overlay.classList.contains('is-open')) overlay.hidden = true; }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function reset() {
    messages = [];
    isLoading = false;
    input.value = '';
    sendButton.disabled = true;
    renderWelcome();
  }

  trigger.addEventListener('click', open);
  document.querySelectorAll('[data-ask-open]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); open(); });
  });
  closeButton.addEventListener('click', close);
  overlay.querySelector('.ask-reset').addEventListener('click', reset);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  input.addEventListener('input', function () { sendButton.disabled = !input.value.trim() || isLoading; });
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });

  document.addEventListener('keydown', function (e) {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      var items = [closeButton].concat([].slice.call(phone.querySelectorAll('button:not([disabled]), input')));
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  renderWelcome();
}());
