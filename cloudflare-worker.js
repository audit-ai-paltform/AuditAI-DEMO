export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Proxy /api/* requests to configured backend origin
    if (url.pathname.startsWith('/api/')) {
      const backendOrigin = (env.BACKEND_URL || 'https://auditai-api.onrender.com').replace(/\/$/, '');
      const targetUrl = `${backendOrigin}${url.pathname}${url.search}`;
      const proxyHeaders = new Headers(request.headers);
      proxyHeaders.delete('host');

      try {
        return await fetch(new Request(targetUrl, {
          method: request.method,
          headers: proxyHeaders,
          body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
          redirect: 'follow',
        }));
      } catch (err) {
        return new Response(JSON.stringify({ success: false, message: 'Backend API unreachable' }), {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // Serve built React SPA assets from frontend/dist
    return env.ASSETS.fetch(request);
  },
};
