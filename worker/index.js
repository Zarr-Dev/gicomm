const DEFAULT_BACKEND = "https://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api";

function securityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);

    if (incoming.pathname === "/api" || incoming.pathname.startsWith("/api/")) {
      const backend = String(env.GICOMM_BACKEND_URL || DEFAULT_BACKEND).replace(/\/+$/, "");
      const destination = backend + incoming.pathname + incoming.search;
      const proxied = new Request(destination, request);
      return securityHeaders(await fetch(proxied));
    }

    return securityHeaders(await env.ASSETS.fetch(request));
  },
};
