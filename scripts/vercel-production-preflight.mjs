import process from "node:process";

const PUBLIC_KEY = "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT";
const EXPECTED_BACKEND_HOST = "ozuvawktzvfhofsmqrkg.supabase.co";

export function validateProductionEnvironment(env = process.env) {
  const errors = [];
  const value = String(env.GICOMM_BACKEND_URL || "").trim();

  if (!value) {
    errors.push("GICOMM_BACKEND_URL belum diatur untuk environment deployment.");
    return errors;
  }

  try {
    const backend = new URL(value);
    if (backend.protocol !== "https:") errors.push("GICOMM_BACKEND_URL harus menggunakan HTTPS.");
    if (backend.username || backend.password) errors.push("GICOMM_BACKEND_URL tidak boleh berisi kredensial.");
    if (backend.search || backend.hash) errors.push("GICOMM_BACKEND_URL tidak boleh memiliki query atau fragment.");
    if (backend.hostname !== EXPECTED_BACKEND_HOST) errors.push("GICOMM_BACKEND_URL harus menunjuk ke project Supabase Gicomm yang benar.");
    if (backend.pathname.replace(/\/$/, "") !== "/functions/v1/gicomm-api") {
      errors.push("GICOMM_BACKEND_URL harus menunjuk ke endpoint Edge Function gicomm-api.");
    }
  } catch {
    errors.push("GICOMM_BACKEND_URL bukan URL yang valid.");
  }

  return errors;
}

export async function checkProductionBackend(env = process.env, fetchImpl = globalThis.fetch) {
  const configurationErrors = validateProductionEnvironment(env);
  if (configurationErrors.length) return configurationErrors;

  const healthUrl = env.GICOMM_BACKEND_URL.replace(/\/$/, "") + "/api/health";
  let response;
  try {
    response = await fetchImpl(healthUrl, {
      method: "GET",
      headers: { Accept: "application/json", apikey: PUBLIC_KEY },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return ["Supabase Edge Function gicomm-api tidak dapat dijangkau atau melewati batas waktu 10 detik."];
  }

  const responseText = await response.text().catch(() => "");
  if (!response.ok) {
    return ["Supabase Edge Function health check merespons HTTP " + response.status + ": " + responseText.slice(0, 240)];
  }

  let payload;
  try { payload = JSON.parse(responseText); }
  catch { return ["Health check tidak mengembalikan JSON yang valid: " + responseText.slice(0, 160)]; }

  if (payload?.status !== "ok" || payload?.service !== "gicomm-api" || payload?.database !== "connected") {
    return ["Health check gagal: API harus berstatus ok dan database harus connected."];
  }
  return [];
}

async function run() {
  const target = String(process.env.VERCEL_ENV || "local");
  if (!["production", "preview"].includes(target)) {
    process.stdout.write("[Gicomm] Health preflight dilewati untuk target " + target + ".\n");
    return;
  }

  const errors = await checkProductionBackend(process.env);
  if (errors.length) {
    process.stderr.write("[Gicomm] Deployment DIBLOKIR. Health check backend belum lulus:\n");
    for (const error of errors) process.stderr.write(" - " + error + "\n");
    process.exitCode = 1;
    return;
  }
  process.stdout.write("[Gicomm] Backend preflight lulus: Supabase Edge Function dan PostgreSQL terhubung.\n");
}

if (process.argv[1] && process.argv[1].endsWith("vercel-production-preflight.mjs")) await run();
