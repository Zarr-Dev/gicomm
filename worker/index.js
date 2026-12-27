const DEFAULT_BACKEND =
  "https://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api";

function applySecurityHeaders(response, { api = false } = {}) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  if (api) {
    headers.set("Cache-Control", "no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function backendUrl(env, incoming) {
  const base = String(env.GICOMM_BACKEND_URL || DEFAULT_BACKEND).replace(/\/+$/, "");
  const target = new URL(base + incoming.pathname + incoming.search);
  if (target.protocol !== "https:") {
    throw new Error("GICOMM_BACKEND_URL must use HTTPS.");
  }
  return target;
}

export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);

    if (incoming.pathname === "/api" || incoming.pathname.startsWith("/api/")) {
      try {
        const destination = backendUrl(env, incoming);
        const upstreamRequest = new Request(destination, request);
        const response = await fetch(upstreamRequest);
        return applySecurityHeaders(response, { api: true });
      } catch (error) {
        console.error("[gicomm-worker] API proxy failed:", error);
        return applySecurityHeaders(
          Response.json(
            { error: { code: "API_UNAVAILABLE", message: "Layanan Gicomm sedang tidak tersedia." } },
            { status: 502 },
          ),
          { api: true },
        );
      }
    }

    return applySecurityHeaders(await env.ASSETS.fetch(request));
  },
};
