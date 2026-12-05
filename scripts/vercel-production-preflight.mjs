import process from "node:process";

export function validateProductionEnvironment(env = process.env) {
  const errors = [];
  const rawBackendUrl = String(env.GICOMM_BACKEND_URL || "").trim();
  const proxySecret = String(env.GICOMM_PROXY_SECRET || "");

  if (!rawBackendUrl) {
    errors.push("GICOMM_BACKEND_URL belum diatur pada Vercel Production.");
  } else {
    try {
      const backend = new URL(rawBackendUrl);
      if (backend.protocol !== "https:") errors.push("GICOMM_BACKEND_URL harus menggunakan HTTPS.");
      if (backend.username || backend.password) errors.push("GICOMM_BACKEND_URL tidak boleh berisi kredensial.");
      if (backend.pathname !== "/" || backend.search || backend.hash) {
        errors.push("GICOMM_BACKEND_URL harus berupa origin saja, tanpa path, query, atau fragment.");
      }
      if (backend.hostname === "gicomm.vercel.app") {
        errors.push("GICOMM_BACKEND_URL tidak boleh menunjuk kembali ke domain frontend Gicomm.");
      }
      if (["localhost", "127.0.0.1", "::1"].includes(backend.hostname)) {
        errors.push("GICOMM_BACKEND_URL tidak boleh menunjuk ke loopback.");
      }
    } catch {
      errors.push("GICOMM_BACKEND_URL bukan URL yang valid.");
    }
    if (rawBackendUrl.endsWith("/")) {
      errors.push("GICOMM_BACKEND_URL tidak boleh diakhiri slash (/).");
    }
  }

  if (!/^[a-f0-9]{64,}$/i.test(proxySecret)) {
    errors.push("GICOMM_PROXY_SECRET harus berupa minimal 32 byte acak dalam format hex (64 karakter).");
  }

  return errors;
}

export async function checkProductionBackend(env = process.env, fetchImpl = globalThis.fetch) {
  const configurationErrors = validateProductionEnvironment(env);
  if (configurationErrors.length) return configurationErrors;

  const healthUrl = new URL("/api/health", env.GICOMM_BACKEND_URL);
  let response;
  try {
    response = await fetchImpl(healthUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-gicomm-proxy-secret": env.GICOMM_PROXY_SECRET,
        "x-forwarded-host": "gicomm.vercel.app"
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
  } catch {
    return ["Backend health check tidak dapat dijangkau atau melewati batas waktu 8 detik."];
  }

  if (!response.ok) {
    return ["Backend health check merespons HTTP " + response.status + "; periksa backend, proxy secret, dan forwarded host."];
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    return ["Backend health check tidak mengembalikan JSON yang valid."];
  }

  if (payload?.status !== "ok" || payload?.service !== "gicomm-api" || payload?.database !== "connected") {
    return ["Backend health check gagal: API harus berstatus ok dan database harus connected."];
  }

  return [];
}

async function run() {
  const target = String(process.env.VERCEL_ENV || "local");
  if (target !== "production") {
    process.stdout.write("[Gicomm] Production configuration preflight dilewati untuk target " + target + ".\n");
    return;
  }

  const errors = await checkProductionBackend(process.env);
  if (errors.length) {
    process.stderr.write("[Gicomm] Production deployment DIBLOKIR. Pemeriksaan backend belum lulus:\n");
    for (const error of errors) process.stderr.write(" - " + error + "\n");
    process.exitCode = 1;
    return;
  }

  process.stdout.write("[Gicomm] Production preflight lulus: HTTPS, proxy secret, API, dan database terverifikasi.\n");
}

if (process.argv[1] && process.argv[1].endsWith("vercel-production-preflight.mjs")) await run();
