const ADMIN_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://unpkg.com https://apis.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://*.googleusercontent.com; connect-src 'self' data: blob: https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://unpkg.com https://fonts.googleapis.com https://fonts.gstatic.com; frame-src 'self' blob: data: https://*.firebaseapp.com https://accounts.google.com; child-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const path = url.pathname.toLowerCase();

    if (host === 'ops.amalimansiphoning.com') {
      if (path === '/ops' || path === '/ops/' || path === '/ops/index.html' || path === '/admin' || path === '/admin.html') {
        return Response.redirect(`${url.origin}/`, 302);
      }
      const targetUrl = new URL(request.url);
      if (path === '/' || path === '/index.html') {
        // Fetch '/ops/' (not '/ops/index.html') so Cloudflare Assets returns 200 directly without a 307 redirect
        targetUrl.pathname = '/ops/';
      } else if (path === '/assets/dist/admin-app.js') {
        targetUrl.pathname = '/ops/admin-app.js';
      } else if (!path.startsWith('/assets/')) {
        return new Response('Not Found', { status: 404 });
      }
      const res = await env.ASSETS.fetch(new Request(targetUrl, request));
      const headers = new Headers(res.headers);
      headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
      headers.set('Content-Security-Policy', ADMIN_CSP);
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }

    if (
      path === '/admin' ||
      path === '/admin.html' ||
      path.startsWith('/admin/') ||
      path === '/ops' ||
      path.startsWith('/ops/')
    ) {
      return new Response('Not Found', { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
};
