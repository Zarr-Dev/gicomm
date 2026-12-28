import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL("../" + path, import.meta.url), "utf8");
}

test("browser authentication uses a publishable key, PKCE, persistence, and refresh", async () => {
  const client = await read("js/adapters/supabase-client.js");
  const adapter = await read("js/adapters/api.js");
  assert.match(client, /sb_publishable_/);
  assert.match(client, /persistSession:\s*true/);
  assert.match(client, /autoRefreshToken:\s*true/);
  assert.match(client, /flowType:\s*"pkce"/);
  assert.doesNotMatch(client, /sb_secret_|service_role|SUPABASE_SECRET_KEY/i);
  assert.match(adapter, /supabase\.auth\.signUp/);
  assert.match(adapter, /supabase\.auth\.signInWithPassword/);
  assert.match(adapter, /supabase\.auth\.signOut/);
  assert.match(adapter, /supabase\.auth\.resetPasswordForEmail/);
  assert.match(adapter, /supabase\.auth\.updateUser/);
  assert.match(adapter, /supabase\.auth\.signInWithOAuth/);
  assert.match(adapter, /supabase\.auth\.setSession/);
  assert.match(adapter, /isProductionRuntime/);
});

test("hosted accounts never fall back to browser Demo Mode", async () => {
  const adapter = await read("js/adapters/api.js");
  assert.match(adapter, /return !\["localhost", "127\.0\.0\.1", "::1"\]\.includes\(host\)/);
  assert.match(adapter, /if \(!isProductionRuntime\(\) && isDemoUser/);
  assert.match(adapter, /if \(!isProductionRuntime\(\) && error && isBackendUnavailable/);
});

test("new Supabase Auth users receive trusted Buyer role and auditable consent", async () => {
  const migration = await read("supabase/migrations/20261226183000_017_auth_identity_and_signup_provisioning.sql");
  assert.match(migration, /BEFORE INSERT ON auth\.users/);
  assert.match(migration, /raw_app_meta_data/);
  assert.match(migration, /"buyer"/);
  assert.match(migration, /GICOMM_POLICY_CONSENT_REQUIRED/);
  assert.match(migration, /GICOMM_REGISTRATION_CLOSED/);
  assert.match(migration, /GICOMM_POLICIES_REQUIRE_APPROVAL/);
  assert.match(migration, /INSERT INTO public\.policy_acceptances/);
  assert.match(migration, /accepted_text, accepted_at/);
  assert.match(migration, /INSERT INTO public\.user_onboarding/);
  assert.match(migration, /username_value/);
  assert.doesNotMatch(migration, /meta\s*->>\s*'role'/);
});

test("username lookup is server-only and resolves to Supabase Auth password login", async () => {
  const migration = await read("supabase/migrations/20261226184000_018_private_username_login_resolution.sql");
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(migration, /SECURITY DEFINER/);
  assert.match(migration, /REVOKE ALL ON FUNCTION public\.gicomm_resolve_login_email/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.gicomm_resolve_login_email\(text\) TO service_role/);
  assert.match(edge, /rpc\/gicomm_resolve_login_email/);
  assert.match(edge, /auth\/v1\/token\?grant_type=password/);
  assert.match(edge, /auth\/v1\/user/);
});

test("message attachment view limits are enforced in a private database function", async () => {
  const migration = await read("supabase/migrations/20261226200000_019_private_message_attachments.sql");
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(migration, /message_attachment_controls/);
  assert.match(migration, /message_attachment_views/);
  assert.match(migration, /view_mode IN \('once','twice','spoiler','full'\)/);
  assert.match(migration, /CASE WHEN a\.view_mode = 'once' THEN 1 ELSE 2 END/);
  assert.match(migration, /GRANT EXECUTE ON FUNCTION public\.gicomm_consume_message_attachment_view/);
  assert.match(edge, /gicomm_consume_message_attachment_view/);
  assert.match(edge, /ATTACHMENT_UNAVAILABLE/);
  assert.match(edge, /chat-attachments/);
});

test("seller application preferences are owner-scoped and restricted to pending applications", async () => {
  const migration = await read("supabase/migrations/20261226203000_020_seller_application_details.sql");
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(migration, /ALTER TABLE public\.seller_application_details ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /user_id = \(SELECT auth\.uid\(\)\)/);
  assert.match(migration, /sp\.status = 'pending'/);
  assert.match(migration, /motivation_codes/);
  assert.match(edge, /seller_application_details/);
  assert.match(edge, /SELLER_POLICY_REQUIRED/);
});

test("Edge Function validates user identity and uses caller JWT for RLS operations", async () => {
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(edge, /auth\/v1\/user/);
  assert.match(edge, /function headers\(service=false,t=""/);
  assert.match(edge, /Authorization|authorization/);
  assert.match(edge, /async function dataQuery/);
  assert.match(edge, /req\("\/rest\/v1\/"\+s\.t[^;]*false,t\)/);
  assert.match(edge, /routePath\(r\.url\)|routePath\(new URL\(r\.url\)\.pathname\)/);
  assert.match(edge, /BACKEND_NOT_CONFIGURED/);
});

test("Your Product library and private downloads require an owned paid order", async () => {
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(edge, /orders\?buyer_id=eq\."\+actor\.id/);
  assert.match(edge, /PURCHASE_NOT_VERIFIED/);
  assert.match(edge, /FULFILLMENT_NOT_READY/);
  assert.match(edge, /product-files/);
  assert.match(edge, /signedObject\("product-files"/);
  assert.match(edge, /commerceLibrary\(u,t\)/);
});

test("checkout cannot create transactions until payment integration is configured", async () => {
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(edge, /PAYMENTS_DISABLED/);
  assert.match(edge, /Pembayaran belum diaktifkan/);
});

test("Vercel preview API routing and health preflight target the real Supabase function", async () => {
  const config = JSON.parse(await read("vercel.json"));
  const preflight = await read("scripts/vercel-production-preflight.mjs");
  assert.equal(config.routes[0].src, "/api/(.*)");
  assert.equal(config.routes[0].dest, "${GICOMM_BACKEND_URL}/api/$1");
  assert.deepEqual(config.routes[0].env, ["GICOMM_BACKEND_URL"]);
  assert.doesNotMatch(JSON.stringify(config), /GICOMM_PROXY_SECRET/);
  assert.match(preflight, /gicomm-api/);
  assert.match(preflight, /database !== "connected"/);
  assert.match(preflight, /GICOMM_BACKEND_URL/);
});

test("Render static hosting routes API directly to Supabase without same-origin cookies", async () => {
  const adapter = await read("js/adapters/api.js");
  assert.match(adapter, /SUPABASE_EDGE_API_ROOT/);
  assert.match(adapter, /host\.endsWith\("\.onrender\.com"\)/);
  assert.match(adapter, /return SUPABASE_EDGE_API_ROOT/);
  assert.match(adapter, /return "\/api"/);
  assert.match(adapter, /credentials: options\.credentials \|\| "same-origin"/);
});

test("Supabase Edge Function permits cross-origin API requests and chat upload preflight", async () => {
  const edge = await read("supabase/functions/gicomm-api/index.ts");
  assert.match(edge, /access-control-allow-origin": "\*"/);
  assert.match(edge, /access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS"/);
  assert.match(edge, /access-control-allow-headers": "authorization, apikey, content-type, accept, x-gicomm-view-mode"/);
  assert.match(edge, /access-control-expose-headers": "content-range, content-length"/);
  assert.match(edge, /if\(r\.method==="OPTIONS"\)return new Response\(null,\{status:204,headers:CORS_HEADERS\}\)/);
  assert.match(edge, /\.\.\.CORS_HEADERS,"Content-Type":row\.mime_type/);
});

test("Cloudflare Worker sends API to Supabase and static requests to allowlisted assets", async () => {
  const worker = await read("worker/index.js");
  const wrangler = JSON.parse(await read("wrangler.jsonc"));
  const build = await read("scripts/build-cloudflare.mjs");
  assert.equal(wrangler.main, "worker/index.js");
  assert.equal(wrangler.assets.binding, "ASSETS");
  assert.ok(wrangler.assets.run_worker_first.includes("/api"));
  assert.match(worker, /GICOMM_BACKEND_URL/);
  assert.match(worker, /new Request\(destination, request\)/);
  assert.match(worker, /env\.ASSETS\.fetch\(request\)/);
  assert.match(build, /PUBLIC_ROOT_FILES/);
  assert.match(build, /PUBLIC_DIRECTORIES/);
  assert.match(build, /server\|supabase\|docs/);
  assert.match(build, /sqlite/);
});

test("Cloudflare release pipeline gates deployment on focused checks and production dispatch is protected", async () => {
  const workflow = await read(".github/workflows/cloudflare-workers.yml");
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /npm run test:production/);
  assert.match(workflow, /npm run build:cloudflare/);
  assert.match(workflow, /refs\/heads\/main/);
  assert.match(workflow, /CLOUDFLARE_API_TOKEN/);
  assert.match(workflow, /CLOUDFLARE_ACCOUNT_ID/);
});


test("seller approval and review metadata cannot be changed by the applicant", async () => {
  const migration = await read("supabase/migrations/20261228170000_021_seller_approval_and_consent_hardening.sql");
  assert.match(migration, /NEW\.status IS DISTINCT FROM OLD\.status/);
  assert.match(migration, /NEW\.reviewed_by IS DISTINCT FROM OLD\.reviewed_by/);
  assert.match(migration, /NEW\.reviewed_at IS DISTINCT FROM OLD\.reviewed_at/);
  assert.match(migration, /NEW\.review_note IS DISTINCT FROM OLD\.review_note/);
  assert.match(migration, /auth\.role\(\)[\s\S]*service_role/);
  assert.match(migration, /private\.gicomm_app_role\(\)[\s\S]*admin/);
  assert.match(migration, /marketplace_seller_applications_enabled/);
  assert.match(migration, /marketplace_seller_policy_version/);
  assert.match(migration, /marketplace_seller_policy_text/);
  assert.match(migration, /BEFORE INSERT OR UPDATE ON public\.seller_profiles/);
  assert.match(migration, /Applicants update own pending seller application details/);
  assert.match(migration, /Applicants and admins read own seller application details/);
  assert.match(migration, /user_id = \(SELECT auth\.uid\(\)\)[\s\S]*private\.gicomm_app_role\(\)/);
  assert.match(migration, /message_attachment_controls_conversation_id_idx/);
  assert.match(migration, /message_attachment_controls_sender_id_idx/);
  assert.match(migration, /message_attachment_views_viewer_id_idx/);
});

test("creator-authored Explore and product detail text is excluded from automatic UI translation", async () => {
  const explore = await read("js/pages/explore.js");
  const productHtml = await read("product.html");
  const i18n = await read("js/components/i18n.js");
  assert.match(explore, /<h2 data-user-content>/);
  assert.match(explore, /class="explore-card-description" data-user-content/);
  assert.match(productHtml, /id="productTitle" data-user-content/);
  assert.match(productHtml, /id="productTagline" class="product-tagline" data-user-content/);
  assert.match(productHtml, /id="productSeller" data-user-content/);
  assert.match(i18n, /\.product-detail-description/);
  assert.match(i18n, /\[data-user-content\]/);
  assert.match(i18n, /if \(isUserContent\(node\)\) return/);
});
