/* Runs in <head> before first paint.
   - marks JS pages, decides whether the session loader runs, prepares the arrival fade
   - safety nets: nothing stays hidden or locked if a later script fails */
(function () {
  var d = document.documentElement, ss = null;
  try { ss = window.sessionStorage; } catch (e) { /* blocked */ }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.classList.add('js');
  /* loader: every refresh or direct visit of the homepage; other pages only on the first view of a session */
  var home = location.pathname === '/' || location.pathname === '/index.html';
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var internal = false;
  try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { /* ok */ }
  var homeLoad = home && (nav.type === 'reload' || !internal);
  if (!reduce && (homeLoad || (ss && !ss.getItem('gr_seen')))) d.classList.add('is-loading');
  if (ss && ss.getItem('gr_nav')) { ss.removeItem('gr_nav'); if (!reduce) d.classList.add('arriving'); }
  /* the session loader covers the page: skip the cross-page fade so the previous page never ghosts through it */
  window.addEventListener('pagereveal', function (e) { if (e.viewTransition && d.classList.contains('is-loading')) { var vt = e.viewTransition; vt.ready.catch(function () {}); vt.finished.catch(function () {}); vt.skipTransition(); } });
  setTimeout(function () { d.classList.remove('is-loading', 'arriving'); d.classList.add('intro-done'); }, 8000);
})();
