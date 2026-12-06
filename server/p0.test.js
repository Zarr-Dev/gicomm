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
const sellerEmail = "showcase@gicomm.invalid";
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

  const adminLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: adminEmail, password: adminPassword },
  });
  assert.equal(adminLogin.response.status, 200);
  assert.equal(adminLogin.payload.data.user.app_metadata.role, "admin");
  const adminCookie = adminLogin.cookie;
  assert.ok(adminCookie);

  const sellerLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: sellerEmail, password: sellerPassword },
  });
  assert.equal(sellerLogin.response.status, 200);
  assert.equal(sellerLogin.payload.data.user.app_metadata.role, "seller");
  const sellerId = sellerLogin.payload.data.user.id;
  const sellerCookie = sellerLogin.cookie;

  const sellerEscalation = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "seller-escalation@example.test", password: "Gicomm-Buyer-Test-2026!", display_name: "Seller Escalation", account_type: "seller" },
  });
  assert.equal(sellerEscalation.response.status, 201);
  assert.equal(sellerEscalation.payload.data.user.app_metadata.role, "buyer");

  const buyerRegister = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "buyer-test@example.test", password: "Gicomm-Buyer-Test-2026!", display_name: "Buyer Test", account_type: "admin" },
  });
  assert.equal(buyerRegister.response.status, 201);
  assert.equal(buyerRegister.payload.data.user.app_metadata.role, "buyer");
  const buyerCookie = buyerRegister.cookie;

  const guestPreferences=await jsonRequest("/api/preferences");
  assert.equal(guestPreferences.response.status,401);
  const defaultPreferences=await jsonRequest("/api/preferences",{cookie:buyerCookie});
  assert.equal(defaultPreferences.response.status,200);
  assert.equal(defaultPreferences.payload.data.theme,"light");
  assert.equal(defaultPreferences.payload.data.defaultView,"grid");
  const savedPreferences=await jsonRequest("/api/preferences",{
    method:"POST",cookie:buyerCookie,
    body:{preferences:{theme:"dark",fontScale:"110",reduceMotion:true}}
  });
  assert.equal(savedPreferences.response.status,200);
  assert.equal(savedPreferences.payload.data.theme,"dark");
  assert.equal(savedPreferences.payload.data.reduceMotion,true);
  const invalidPreferences=await jsonRequest("/api/preferences",{
    method:"POST",cookie:buyerCookie,
    body:{preferences:{role:"seller"}}
  });
  assert.equal(invalidPreferences.response.status,400);
  const persistedPreferences=await jsonRequest("/api/preferences",{cookie:buyerCookie});
  assert.equal(persistedPreferences.payload.data.fontScale,"110");

  const fixedDemoLogin = await jsonRequest("/api/auth/login", {
    method:"POST",
    body:{email:"demo-buyer@gicomm.invalid",password:"Gicomm-Demo-2026!"}
  });
  assert.equal(fixedDemoLogin.response.status,200);
  assert.equal(fixedDemoLogin.payload.data.user.app_metadata.role,"buyer");
  assert.equal(fixedDemoLogin.payload.data.user.app_metadata.is_demo,true);
  const fixedDemoDenied = await jsonRequest("/api/data/products", {
    method:"POST",cookie:fixedDemoLogin.cookie,
    body:{action:"insert",payload:{title:"No escalation",slug:"fixed-demo-cannot-sell",product_type_id:"software",category_id:"applications",price:0}}
  });
  assert.equal(fixedDemoDenied.response.status,403);

  const demoLogin = await jsonRequest("/api/auth/demo", { method:"POST", body:{} });
  assert.equal(demoLogin.response.status,201);
  assert.equal(demoLogin.payload.data.user.app_metadata.role,"buyer");
  assert.equal(demoLogin.payload.data.user.app_metadata.is_demo,true);
  assert.ok(demoLogin.cookie);
  const demoUserId=demoLogin.payload.data.user.id;
  const demoProfile=await jsonRequest("/api/profile/"+demoUserId,{cookie:demoLogin.cookie});
  assert.equal(demoProfile.response.status,200);
  assert.equal(demoProfile.payload.data.display_name,"Penjelajah Gicomm");
  assert.ok(demoProfile.payload.data.username);
  const demoWishlist=await jsonRequest("/api/data/saved_products",{
    method:"POST",cookie:demoLogin.cookie,body:{action:"select",columns:"user_id,product_id"}
  });
  assert.equal(demoWishlist.response.status,200);
  assert.equal(demoWishlist.payload.data.length,3);
  const demoAdminDenied=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:demoLogin.cookie,body:{action:"list_users"}
  });
  assert.equal(demoAdminDenied.response.status,403);
  const demoProductDenied=await jsonRequest("/api/data/products",{
    method:"POST",cookie:demoLogin.cookie,
    body:{action:"insert",payload:{title:"Tidak boleh",slug:"demo-buyer-not-seller",product_type_id:"software",category_id:"applications",price:0}}
  });
  assert.equal(demoProductDenied.response.status,403);
  const demoProfileUpdate=await jsonRequest("/api/profile/"+demoUserId,{
    method:"POST",cookie:demoLogin.cookie,
    body:{display_name:"Penjelajah Uji",username:"penjelajah-uji",bio:"Menguji pengaturan profil akun demo.",website_url:"https://example.test"}
  });
  assert.equal(demoProfileUpdate.response.status,200);
  assert.equal(demoProfileUpdate.payload.data.display_name,"Penjelajah Uji");
  const secondDemo=await jsonRequest("/api/auth/demo",{method:"POST",body:{}});
  assert.equal(secondDemo.response.status,201);
  assert.notEqual(secondDemo.payload.data.user.id,demoUserId);
  const firstDemoStillExists=await jsonRequest("/api/profile/"+demoUserId,{cookie:demoLogin.cookie});
  assert.equal(firstDemoStillExists.response.status,200);
  assert.equal(firstDemoStillExists.payload.data.display_name,"Penjelajah Uji");

  const showcaseProducts=await jsonRequest("/api/data/products",{
    method:"POST",body:{action:"select",columns:"id,title,license_type,license_terms",filters:[{column:"status",op:"eq",value:"published"}]}
  });
  assert.equal(showcaseProducts.response.status,200);
  assert.ok(showcaseProducts.payload.data.length>=4);
  assert.ok(showcaseProducts.payload.data.every(product=>product.license_type));

  const categories = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "applications" }] },
  });
  const types = await jsonRequest("/api/data/product_types", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "software" }] },
  });
  assert.equal(categories.payload.data.length, 1);
  assert.equal(types.payload.data.length, 1);

  const invalidCustomLicense=await jsonRequest("/api/data/products",{
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",payload:{product_type_id:types.payload.data[0].id,category_id:categories.payload.data[0].id,title:"Missing License Terms",slug:"missing-license-terms",description:"Invalid custom license.",price:0,license_type:"custom"}}
  });
  assert.equal(invalidCustomLicense.response.status,400);
  assert.equal(invalidCustomLicense.payload.error.code,"INVALID_LICENSE");

  const adminPublishedProduct=await jsonRequest("/api/data/products",{
    method:"POST",cookie:adminCookie,
    body:{action:"insert",returning:true,payload:{product_type_id:types.payload.data[0].id,category_id:categories.payload.data[0].id,title:"Admin Published Listing",slug:"admin-published-listing",description:"Created by an Admin directly into the published state.",price:5000,status:"published",license_type:"commercial",license_terms:"Commercial use permitted for the project owner."}}
  });
  assert.equal(adminPublishedProduct.response.status,201);
  assert.equal(adminPublishedProduct.payload.data.status,"published");
  assert.equal(adminPublishedProduct.payload.data.license_type,"commercial");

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
        license_type: "custom",
        license_terms: "Demo test terms for a creator-custom license.",
      },
    },
  });
  assert.equal(product.response.status, 201);
  const ownProducts = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: { action: "select", columns: "id,seller_id,title,status,license_type,license_terms", filters: [{ column: "seller_id", op: "eq", value: sellerId }, { column: "status", op: "eq", value: "draft" }] },
  });
  assert.equal(ownProducts.payload.data.length, 1);
  assert.equal(ownProducts.payload.data[0].seller_id, sellerId);
  assert.equal(ownProducts.payload.data[0].status, "draft");
  assert.equal(ownProducts.payload.data[0].license_type, "custom");
  assert.equal(ownProducts.payload.data[0].license_terms, "Demo test terms for a creator-custom license.");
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
    body: { action: "select", columns: "id,title,status,license_type,license_terms", filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(published.payload.data.length, 1);
  assert.equal(published.payload.data[0].status, "published");
  assert.equal(published.payload.data[0].license_type, "custom");
  assert.equal(published.payload.data[0].license_terms, "Demo test terms for a creator-custom license.");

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
