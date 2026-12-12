import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 32000 + randomInt(12000);
const databasePath = join(tmpdir(), "gicomm-p0-" + process.pid + "-" + port + ".sqlite");
const mediaDirectory = join(tmpdir(), "gicomm-media-" + process.pid + "-" + port);
const base = "http://127.0.0.1:" + port;
const adminEmail = "admin-test@example.test";
const adminPassword = "Gicomm-Admin-Test-2026!";
const sellerEmail = "seller-test@example.test";
const sellerPassword = "Gicomm-Seller-Test-2026!";
let server;

async function jsonRequest(path, { method = "GET", cookie = "", body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => null);
  return { response, payload, cookie: response.headers.get("set-cookie")?.split(";")[0] || "" };
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const { response } = await jsonRequest("/api/health");
      if (response.ok) return;
    } catch {
      // The child process may still be starting.
    }
    await delay(100);
  }
  throw new Error("Gicomm API did not become ready.");
}

test("P0 backend: auth, ownership, moderation, public catalog, and wishlist", async (t) => {
  server = spawn(process.execPath, ["server/index.js"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: String(port),
      DATABASE_PATH: databasePath,
      GICOMM_MEDIA_DIR: mediaDirectory,
      GOOGLE_CLIENT_ID: "",
      GICOMM_ADMIN_EMAIL: adminEmail,
      GICOMM_ADMIN_PASSWORD: adminPassword,
    },
    stdio: "ignore",
  });

  t.after(async () => {
    if (server && server.exitCode === null) {
      await new Promise((resolve) => {
        server.once("exit", resolve);
        server.kill("SIGTERM");
      });
    }
    for (const suffix of ["", "-shm", "-wal"]) {
      try { rmSync(databasePath + suffix, { force: true }); } catch {}
    }
    try { rmSync(mediaDirectory, { recursive:true, force:true }); } catch {}
  });

  await waitUntilReady();

  const health = await jsonRequest("/api/health");
  assert.equal(health.payload.status, "ok");
  assert.equal(health.payload.database, "connected");

  const renderHealth = await jsonRequest("/healthz");
  assert.equal(renderHealth.response.status, 200);
  assert.equal(renderHealth.payload.status, "ok");
  assert.equal(renderHealth.payload.service, "gicomm-api");
  assert.equal(renderHealth.payload.database, "connected");

  const adminLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: adminEmail, password: adminPassword },
  });
  assert.equal(adminLogin.response.status, 200);
  assert.equal(adminLogin.payload.data.user.app_metadata.role, "admin");
  const adminCookie = adminLogin.cookie;
  assert.ok(adminCookie);

  const buyerRegister = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "buyer-test@example.test", password: "Gicomm-Buyer-Test-2026!", display_name: "Buyer Test", username: "buyer_test", account_type: "seller" },
  });
  assert.equal(buyerRegister.response.status, 201);
  assert.equal(buyerRegister.payload.data.user.app_metadata.role, "buyer");
  const buyerCookie = buyerRegister.cookie;
  const duplicateUsername = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "another-buyer@example.test", password: "Gicomm-Another-Buyer-2026!", display_name: "Another Buyer", username: "buyer_test" },
  });
  assert.equal(duplicateUsername.response.status, 409);
  assert.equal(duplicateUsername.payload.error.code, "USERNAME_EXISTS");

  const sellerLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: "gicomm_demo", password: "GicommDemo!2026" },
  });
  assert.equal(sellerLogin.response.status, 200);
  assert.equal(sellerLogin.payload.data.user.app_metadata.role, "seller");
  const sellerId = sellerLogin.payload.data.user.id;
  const sellerCookie = sellerLogin.cookie;

  const demoLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: "demo@gicomm.test", password: "GicommDemo!2026" },
  });
  assert.equal(demoLogin.response.status, 200);
  assert.equal(demoLogin.payload.data.user.app_metadata.role, "seller");
  const demoCookie = demoLogin.cookie;

  const demoProfileUpdate = await jsonRequest("/api/profile/" + demoLogin.payload.data.user.id, {
    method: "PATCH",
    cookie: demoCookie,
    body: { display_name: "Gicomm Demo Creator", bio: "Persistent demo profile.", website_url: "https://example.test" },
  });
  assert.equal(demoProfileUpdate.response.status, 200);
  assert.equal(demoProfileUpdate.payload.data.bio, "Persistent demo profile.");

  const categories = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "applications" }] },
  });
  const allCategories = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "is_active", op: "eq", value: 1 }] },
  });
  const booleanFilteredCategories = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "is_active", op: "eq", value: true }] },
  });
  const invalidFilterValue = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: { unexpected: "object" } }] },
  });
  const types = await jsonRequest("/api/data/product_types", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "software" }] },
  });
  const allTypes = await jsonRequest("/api/data/product_types", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "is_active", op: "eq", value: 1 }] },
  });
  const typeCategoryMappings = await jsonRequest("/api/data/product_type_categories", {
    method: "POST",
    body: { action: "select", columns: "product_type_id,category_id" },
  });
  assert.equal(categories.payload.data.length, 1);
  assert.equal(booleanFilteredCategories.response.status, 200);
  assert.equal(booleanFilteredCategories.payload.data.length, allCategories.payload.data.length);
  assert.equal(invalidFilterValue.response.status, 400);
  assert.equal(types.payload.data.length, 1);
  const categorySlugs = new Set(allCategories.payload.data.map((category) => category.slug));
  for (const slug of ["applications","ebooks","games","films-media","online-courses","design-assets","templates-ui-kits","fonts-icons","photos-3d-assets","game-assets","music-audio","video-motion","plugins-extensions","design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]) {
    assert.ok(categorySlugs.has(slug), "Missing digital marketplace category: " + slug);
  }
  const categoriesById = new Map(allCategories.payload.data.map((category) => [category.id,category.slug]));
  const typesBySlug = new Map(allTypes.payload.data.map((type) => [type.slug,type.id]));
  const mappedCategoryIds = new Set(typeCategoryMappings.payload.data.map((mapping) => mapping.category_id));
  for (const [id,slug] of categoriesById) {
    assert.ok(mappedCategoryIds.has(id), "Every marketplace category must be available to a product type: " + slug);
  }
  const mappedCategories = new Set(typeCategoryMappings.payload.data.map((mapping) =>
    typesBySlug.get("digital-services") === mapping.product_type_id ? categoriesById.get(mapping.category_id) : null
  ).filter(Boolean));
  for (const slug of ["design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]) {
    assert.ok(mappedCategories.has(slug), "Digital services must be available to sellers: " + slug);
  }

  const product = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: {
      action: "insert",
      payload: {
        seller_id: "attacker-controlled-id",
        product_type_id: types.payload.data[0].id,
        category_id: categories.payload.data[0].id,
        title: "Digital Template Pack",
        slug: "digital-template-pack",
        description: "A digital template listing.",
        price: 25000,
        currency: "IDR",
        status: "published",
      },
    },
  });
  assert.equal(product.response.status, 201);
  const ownProducts = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: { action: "select", columns: "id,seller_id,title,status", filters: [{ column: "seller_id", op: "eq", value: sellerId }] },
  });
  assert.equal(ownProducts.payload.data.length, 1);
  assert.equal(ownProducts.payload.data[0].seller_id, sellerId);
  assert.equal(ownProducts.payload.data[0].status, "draft");
  const productId = ownProducts.payload.data[0].id;

  const beforeApproval = await jsonRequest("/api/data/products", {
    method: "POST",
    body: { action: "select", columns: "id", filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(beforeApproval.payload.data.length, 0);

  const buyerAttempt = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "update", payload: { status: "published" }, filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(buyerAttempt.response.status, 403);

  const submitReview = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: { action: "update", payload: { status: "pending_review" }, filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(submitReview.response.status, 200);

  const reviewQueue = await jsonRequest("/api/data/product_revisions", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "select", columns: "id,product_id,status", filters: [{ column: "status", op: "eq", value: "pending_review" }] },
  });
  assert.equal(reviewQueue.payload.data.length, 1);

  const approve = await jsonRequest("/api/data/product_revisions", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "update", payload: { status: "approved" }, filters: [{ column: "id", op: "eq", value: reviewQueue.payload.data[0].id }] },
  });
  assert.equal(approve.response.status, 200);

  const published = await jsonRequest("/api/data/products", {
    method: "POST",
    body: { action: "select", columns: "id,title,status", filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(published.payload.data.length, 1);
  assert.equal(published.payload.data[0].status, "published");

  const save = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "insert", payload: { user_id: sellerId, product_id: productId } },
  });
  assert.equal(save.response.status, 200);
  const wishlist = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "select", columns: "user_id,product_id" },
  });
  assert.equal(wishlist.payload.data.length, 1);
  assert.equal(wishlist.payload.data[0].user_id, buyerRegister.payload.data.user.id);


  const campaignBanners = await jsonRequest("/api/data/campaign_banners", {
    method:"POST",
    body:{action:"select",columns:"id,type,image_url,is_active,sort_order",orders:[{column:"sort_order",ascending:true}]}
  });
  assert.equal(campaignBanners.response.status,200);
  assert.equal(campaignBanners.payload.data.length,2);
  assert.deepEqual(campaignBanners.payload.data.map((banner)=>banner.type),["general","commercial"]);
  assert.ok(campaignBanners.payload.data.every((banner)=>banner.image_url.startsWith("/campaign-templates/")));

  const sellerCannotCreateBanner = await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    cookie:sellerCookie,
    body:{action:"insert",payload:{type:"general",image_url:"/campaign-templates/general.svg",alt_text:"Banner tidak sah",is_active:true,sort_order:30}}
  });
  assert.equal(sellerCannotCreateBanner.response.status,403);

  const createBanner = await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"insert",returning:true,payload:{type:"general",image_url:"/campaign-templates/general.svg",alt_text:"Kampanye uji integrasi",target_href:"#catalog",is_active:true,sort_order:30}}
  });
  assert.equal(createBanner.response.status,201);
  const campaignBannerId=createBanner.payload.data.id;
  assert.ok(campaignBannerId);

  const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/+ioAAAAASUVORK5CYII=","base64");
  const uploadResponse=await fetch(base+"/api/admin/campaign-banners/"+campaignBannerId+"/image",{
    method:"POST",
    headers:{Cookie:adminCookie,"Content-Type":"image/png"},
    body:png
  });
  const uploadPayload=await uploadResponse.json();
  assert.equal(uploadResponse.status,200);
  const uploadedImageUrl=uploadPayload.data.image_url;
  assert.match(uploadedImageUrl,/^\/api\/media\/campaign-banners\//);

  const previewResponse=await fetch(base+uploadedImageUrl,{headers:{Cookie:adminCookie}});
  assert.equal(previewResponse.status,200);
  assert.equal(previewResponse.headers.get("content-type"),"image/png");

  const updateBanner=await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"update",payload:{alt_text:"Banner kampanye diperbarui",is_active:false,sort_order:45},filters:[{column:"id",op:"eq",value:campaignBannerId}]}
  });
  assert.equal(updateBanner.response.status,200);
  const publicBannerList=await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    body:{action:"select",columns:"id,type",filters:[{column:"id",op:"eq",value:campaignBannerId}]}
  });
  assert.equal(publicBannerList.payload.data.length,0);
  const adminBannerList=await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"select",columns:"id,type,alt_text,is_active,sort_order",filters:[{column:"id",op:"eq",value:campaignBannerId}]}
  });
  assert.equal(adminBannerList.payload.data[0].alt_text,"Banner kampanye diperbarui");
  assert.equal(adminBannerList.payload.data[0].is_active,0);

  const adminPreviewInactive=await fetch(base+uploadedImageUrl,{headers:{Cookie:adminCookie}});
  assert.equal(adminPreviewInactive.status,200);
  const publicCannotFetchInactive=await fetch(base+uploadedImageUrl);
  assert.equal(publicCannotFetchInactive.status,404);

  const deleteBanner=await jsonRequest("/api/data/campaign_banners",{
    method:"POST",
    cookie:adminCookie,
    body:{action:"delete",filters:[{column:"id",op:"eq",value:campaignBannerId}]}
  });
  assert.equal(deleteBanner.response.status,200);
  assert.equal(deleteBanner.payload.count,1);
  const deletedImage=await fetch(base+uploadedImageUrl,{headers:{Cookie:adminCookie}});
  assert.equal(deletedImage.status,404);

  const googleConfig=await jsonRequest("/api/auth/google/config");
  assert.equal(googleConfig.response.status,200);
  assert.equal(googleConfig.payload.enabled,false);
  const googleNotConfigured=await jsonRequest("/api/auth/google",{
    method:"POST",body:{credential:"invalid",nonce:"invalid",account_type:"buyer"}
  });
  assert.equal(googleNotConfigured.response.status,503);

  const sellerCannotReadAdminDirectory = await jsonRequest("/api/functions/gicomm-admin", {
    method: "POST", cookie: sellerCookie, body: { action: "list_users" },
  });
  assert.equal(sellerCannotReadAdminDirectory.response.status, 403);


  const sessionMe = await jsonRequest("/api/auth/me", { cookie: sellerCookie });
  assert.equal(sessionMe.response.status,200);
  assert.equal(sessionMe.payload.user.id,sellerId);
  assert.equal(sessionMe.payload.user.app_metadata.role,"seller");

  const invalidPassword = await jsonRequest("/api/auth/login",{
    method:"POST",
    body:{email:sellerEmail,password:"Wrong-Gicomm-Password-2026!"}
  });
  assert.equal(invalidPassword.response.status,401);
  assert.equal(invalidPassword.payload.error.code,"INVALID_CREDENTIALS");

  const buyerLogin = await jsonRequest("/api/auth/login",{
    method:"POST",
    body:{email:"buyer-test@example.test",password:"Gicomm-Buyer-Test-2026!"}
  });
  assert.equal(buyerLogin.response.status,200);
  assert.ok(buyerLogin.cookie);
  const buyerSessionMe = await jsonRequest("/api/auth/me",{cookie:buyerLogin.cookie});
  assert.equal(buyerSessionMe.payload.user.email,"buyer-test@example.test");

  const buyerLogout = await jsonRequest("/api/auth/logout",{
    method:"POST",cookie:buyerLogin.cookie,body:{}
  });
  assert.equal(buyerLogout.response.status,200);
  assert.match(buyerLogout.response.headers.get("set-cookie")||"",/Max-Age=0/);
  const buyerAfterLogout = await jsonRequest("/api/auth/me",{cookie:buyerLogin.cookie});
  assert.equal(buyerAfterLogout.payload.user,null);

  const selfDowngrade = await jsonRequest("/api/functions/gicomm-admin", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "set_role", user_id: adminLogin.payload.data.user.id, role: "member" },
  });
  assert.equal(selfDowngrade.response.status, 403);
});
