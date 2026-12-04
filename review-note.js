// Pinned note for portfolio reviews. Shows once per browser session,
// a moment after load; the X dismisses it for the rest of the session.
(function () {
  var note = document.getElementById('review-note');
  var close = document.getElementById('review-note-close');
  if (!note || !close) return;

  var KEY = 'reviewNoteDismissed';
  var dismissed = false;
  try { dismissed = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (dismissed) return;

  setTimeout(function () {
    note.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { note.classList.add('is-visible'); });
    });
  }, 1200);

  close.addEventListener('click', function () {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    note.classList.remove('is-visible');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { note.hidden = true; }, reduce ? 0 : 300);
  });
})();
