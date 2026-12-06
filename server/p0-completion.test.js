import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read=(path)=>readFile(new URL(path,import.meta.url),"utf8");
const [login,auth,api,backend,db,dashboard,dashboardJs,admin,adminJs,marketplace,marketplaceJs,product,productJs,styles,loadingStyles]=await Promise.all([
  read("../login.html"),read("../js/pages/auth.js"),read("../js/adapters/api.js"),read("./index.js"),
  read("./db.js"),read("../dashboard.html"),read("../js/pages/dashboard.js"),read("../admin.html"),
  read("../js/pages/admin.js"),read("../index.html"),read("../js/pages/marketplace.js"),
  read("../product.html"),read("../js/pages/product.js"),read("../css/p0-completion.css"),read("../css/style.css")
]);

test("demo sign-in is a dedicated, rate-limited backend flow",()=>{
  assert.match(login,/id="demoLogin"/);
  assert.match(auth,/signInDemo\(\)/);
  assert.match(auth,/nextPath\?safeNext:"index\.html"/);
  assert.match(api,/request\("\/auth\/demo"/);
  assert.match(backend,/url\.pathname==="\/api\/auth\/demo"/);
  assert.match(backend,/rateLimit\(req,"demo_login"/);
  assert.match(backend,/role='buyer'/);
  assert.match(backend,/is_demo/);
  assert.match(backend,/issueSession\(res,id\)/);
  assert.match(dashboard,/id="accountModeBadge"/);
});

test("demo account is distinct from Seller and Admin privileges",()=>{
  assert.match(backend,/requireRole\(user,\["admin"\]\)/);
  assert.match(backend,/function adminFunction\(res,user,body\)/);
  const demoRoute=backend.slice(backend.indexOf('url.pathname==="/api/auth/demo"'),backend.indexOf('url.pathname==="/api/auth/register"'));
  assert.match(demoRoute,/'buyer'/);
  assert.match(db,/is_demo INTEGER NOT NULL DEFAULT 0/);
  assert.match(dashboardJs,/Akun demonstrasi sementara/);
  assert.match(dashboardJs,/kredensial demo bersama/);
});

test("account profile, password, status and export controls are connected",()=>{
  assert.match(dashboard,/id="openProfileSettings"/);
  assert.match(dashboard,/id="exportAccountSummary"/);
  assert.match(dashboard,/id="profileCompletionText"/);
  assert.match(dashboardJs,/function renderSettings\(\)/);
  assert.match(dashboardJs,/platform\.updateProfile/);
  assert.match(dashboardJs,/platform\.auth\.updateUser/);
  assert.match(dashboardJs,/function exportAccountSummary\(\)/);
  assert.match(dashboardJs,/new Blob\(\[JSON\.stringify\(exportData/);
  assert.match(api,/async updateProfile\(userId, profile\)/);
  assert.match(backend,/url\.pathname\.startsWith\("\/api\/profile\/"\)/);
});

test("Seller and Admin can declare product license metadata through moderation",()=>{
  for(const id of ["productLicenseType","productLicenseTerms"]) assert.match(admin,new RegExp('id="'+id+'"'));
  assert.match(dashboardJs,/id='sellerLicenseType'/);
  assert.match(dashboardJs,/id='sellerLicenseTerms'/);
  assert.match(adminJs,/license_type:\$\("productLicenseType"\)\.value/);
  assert.match(backend,/INVALID_LICENSE/);
  assert.match(backend,/proposed_license_type/);
  assert.match(backend,/proposed_license_terms/);
  assert.match(db,/license_type TEXT NOT NULL DEFAULT 'personal'/);
  assert.match(db,/proposed_license_type TEXT NOT NULL DEFAULT 'personal'/);
});

test("license terms are visible in both catalog cards and product details",()=>{
  assert.match(marketplaceJs,/LICENSE_LABELS\[product\.license_type\]/);
  assert.match(marketplaceJs,/license_type,license_terms,created_at/);
  assert.match(product,/id="productLicense"/);
  assert.match(product,/id="productLicenseTerms"/);
  assert.match(productJs,/LICENSE_LABELS\[licenseType\]/);
  assert.match(productJs,/product\.license_terms/);
  assert.match(styles,/\.product-license-card/);
});

test("out-of-scope purchase controls stay explicitly unavailable in P0",()=>{
  assert.match(product,/<button type="button" class="product-buy-button" disabled>Beli sekarang<\/button>/);
  assert.match(product,/Checkout dan pembayaran belum diaktifkan/);
  assert.match(dashboard,/My Library/);
  assert.match(dashboardJs,/hak akses unduhan akan diaktifkan setelah sistem transaksi/);
  assert.match(dashboardJs,/Sistem checkout dan pembayaran belum diaktifkan/);
});


test("new email and Google identities are always created as Buyer",()=>{
  const register=backend.slice(backend.indexOf('url.pathname==="/api/auth/register"'),backend.indexOf('url.pathname==="/api/auth/login"'));
  assert.match(register,/const role="buyer"/);
  assert.doesNotMatch(register,/account_type.*seller/);
  assert.match(backend,/function signInGoogleUser\(res,profile\)/);
  assert.match(backend,/function signInGoogleUser\(res,profile\)[\s\S]{0,2200}?const role="buyer"/);
  assert.doesNotMatch(backend,/signInGoogleUser\(res,profile,accountType\)/);
  assert.match(login,/id="buyerAccountNotice"/);
  assert.doesNotMatch(login,/<option value="seller">/);
  assert.doesNotMatch(auth,/accountTypeInput/);
  assert.match(auth,/display_name: displayName/);
  assert.match(dashboardJs,/verifikasi, penilaian, dan onboarding resmi/);
});

test("mutating Preview API requests accept only explicitly configured same-origin hosts",()=>{
  assert.match(backend,/GICOMM_ALLOWED_ORIGINS/);
  assert.match(backend,/configuredOrigins\.includes\(origin\)/);
  assert.match(backend,/requireTrustedVercelProxy\(req\)/);
  assert.match(backend,/timingSafeEqual\(suppliedSecret,expectedSecret\)/);
});

test("account preferences are persisted and validated server-side",()=>{
  assert.match(db,/CREATE TABLE IF NOT EXISTS account_preferences/);
  assert.match(backend,/DEFAULT_ACCOUNT_PREFERENCES/);
  assert.match(backend,/validatePreferencePatch/);
  assert.ok(backend.includes('url.pathname==="/api/preferences"'));
  assert.match(backend,/UNKNOWN_PREFERENCE/);
  assert.match(api,/async getPreferences\(\)/);
  assert.match(api,/async updatePreferences\(preferences\)/);
  assert.match(dashboardJs,/accountPreferencesForm/);
  assert.match(dashboardJs,/platform.updatePreferences/);
  assert.match(marketplaceJs,/applyMarketplacePreferences/);
  for(const key of ["showCampaignBanners","showCategoryBrowser","hideAccountEmail","confirmSignOut","openProductsInNewTab","searchDescriptions","stickyHeader","catalogColumns"]) assert.match(backend,new RegExp(key));
  assert.match(dashboardJs,/24 pengaturan aktif/);
});

test("marketplace uses a vertical shimmer skeleton while catalog data is loading",()=>{
  assert.match(marketplace,/class="market-product-skeleton"/);
  assert.match(marketplaceJs,/function renderCatalogSkeletons/);
  assert.match(marketplaceJs,/renderCatalogSkeletons\(\)/);
  assert.match(loadingStyles,/gicomm-skeleton-drop/);
  assert.match(loadingStyles,/pref-reduce-motion/);
});

test("all pages load the shared P0 additions without replacing the existing design system",()=>{
  for(const html of [login,dashboard,admin,marketplace,product]) {
    assert.match(html,/css\/p0-completion\.css/);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
    assert.equal(new Set(ids).size,ids.length,"Page contains duplicate IDs");
  }
});
