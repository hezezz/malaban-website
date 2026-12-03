/* On-site Admin Mode pill. Public file: contains no emails or secrets.
   Localhost: shows when a local preview session exists.
   Production: shows only if Cloudflare Access confirms the visitor's signed identity
   (/cdn-cgi/access/get-identity is answered by Cloudflare's edge, not forgeable in the browser).
   This pill is cosmetic; real protection is Cloudflare Access on /admin and /api/admin/*. */
(function () {
  var SESSION_KEY = 'amaliman_admin_session_v1';
  var isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  function show() {
    if (document.getElementById('am-admin-pill')) return;
    var bar = document.createElement('div');
    bar.id = 'am-admin-pill';
    bar.className = 'fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-brand-800 text-white text-xs shadow-lg border border-white/15';
    bar.innerHTML =
      '<span class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>' +
      '<span class="font-semibold">Admin Mode</span>' +
      '<span class="text-white/40">|</span>' +
      '<a href="admin.html" class="font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2">Dashboard</a>' +
      '<button type="button" class="ml-1 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white/90 font-medium cursor-pointer">Sign out</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
      if (!isLocal) { location.href = '/cdn-cgi/access/logout'; return; }
      bar.remove();
    });
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.gsap.from(bar, { y: 16, opacity: 0, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
  }

  if (isLocal) {
    try { if (JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')) show(); } catch (e) {}
    return;
  }
  // Only users who already signed in at /admin carry the Access cookie; everyone else gets a non-200 and sees nothing.
  fetch('/cdn-cgi/access/get-identity', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (id) { if (id && id.email) show(); })
    .catch(function () {});
})();
