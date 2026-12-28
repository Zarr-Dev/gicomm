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
      GICOMM_SELLER_ONBOARDING_ENABLED: "true",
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

  const staticScript = await fetch(base + "/js/pages/dashboard.js");
  assert.equal(staticScript.headers.get("cache-control"), "no-cache");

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
  const adminHealth=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"get_system_health"},
  });
  assert.equal(adminHealth.response.status,200);
  assert.equal(adminHealth.payload.data.status,"healthy");
  assert.ok(adminHealth.payload.data.checks.some((item)=>item.id==="database_connection"&&item.status==="ok"));
  assert.ok(adminHealth.payload.data.checks.some((item)=>item.id==="database_integrity"&&item.status==="ok"));
  assert.ok(adminHealth.payload.data.checks.some((item)=>item.id==="foreign_keys"&&item.status==="ok"));
  assert.ok(adminHealth.payload.data.checks.some((item)=>item.id==="foreign_key_integrity"&&item.status==="ok"));
  assert.equal(adminHealth.payload.data.summary.failed,0);
  assert.equal(JSON.stringify(adminHealth.payload.data).includes(adminPassword),false);
  assert.ok(adminCookie);
  const removedSharedDemo = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: "demo@gicomm.test", password: "GicommDemo!2026" },
  });
  assert.equal(removedSharedDemo.response.status, 401);

  const marketplaceSettings=await jsonRequest("/api/marketplace/settings");
  assert.equal(marketplaceSettings.response.status,200);
  assert.equal(marketplaceSettings.payload.data.buyer_registration_enabled,true);
  assert.equal(marketplaceSettings.payload.data.seller_applications_enabled,true);
  assert.equal(marketplaceSettings.payload.data.seller_onboarding_ready,true);
  assert.equal(marketplaceSettings.payload.data.currency,"IDR");
  assert.equal(marketplaceSettings.payload.data.payments_enabled,false);
  assert.match(marketplaceSettings.payload.data.terms_text,/DRAFT/);
  const adminSettings=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"get_marketplace_settings"},
  });
  assert.equal(adminSettings.response.status,200);
  assert.equal(adminSettings.payload.data.terms_version,marketplaceSettings.payload.data.terms_version);

  const initialStorefrontConfig=await jsonRequest("/api/storefront/config");
  assert.equal(initialStorefrontConfig.response.status,200);
  assert.deepEqual(initialStorefrontConfig.payload.data.controls.layout.sections.map((item)=>item.id),
    ["home","categories","catalog","creator","faq"]);
  assert.equal(Array.isArray(initialStorefrontConfig.payload.data.popularity),true);

  const initialControls=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"get_platform_controls"},
  });
  assert.equal(initialControls.response.status,200);
  const changedControls={
    layout:{sections:[
      {id:"home",enabled:true,order:4},
      {id:"categories",enabled:true,order:0},
      {id:"catalog",enabled:true,order:1},
      {id:"creator",enabled:false,order:2},
      {id:"faq",enabled:true,order:3},
    ]},
    ranking:{mode:"popular",recencyWeight:0,popularityWeight:100,freshnessDays:45},
    catalog:{productsPerPage:12,showDemoWhenEmpty:false},
  };
  const savedControls=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"update_platform_controls",controls:changedControls},
  });
  assert.equal(savedControls.response.status,200);
  assert.equal(savedControls.payload.data.ranking.mode,"popular");
  assert.equal(savedControls.payload.data.catalog.productsPerPage,12);
  const publicChangedConfig=await jsonRequest("/api/storefront/config");
  assert.equal(publicChangedConfig.payload.data.controls.layout.sections.find((item)=>item.id==="creator").enabled,false);
  assert.equal(publicChangedConfig.payload.data.controls.ranking.popularityWeight,100);

  const invalidWeights=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"update_platform_controls",controls:{
      ...changedControls,ranking:{...changedControls.ranking,recencyWeight:50,popularityWeight:25},
    }},
  });
  assert.equal(invalidWeights.response.status,400);
  assert.equal(invalidWeights.payload.error.code,"INVALID_PLATFORM_RANKING");

  const liveAnalytics=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"get_admin_analytics",range_days:7},
  });
  assert.equal(liveAnalytics.response.status,200);
  assert.equal(liveAnalytics.payload.data.rangeDays,7);
  assert.equal(typeof liveAnalytics.payload.data.users.total,"number");
  assert.equal(typeof liveAnalytics.payload.data.wishlist.totalSaves,"number");
  assert.equal(typeof liveAnalytics.payload.data.messaging.messagesInRange,"number");
  assert.equal(liveAnalytics.payload.data.commerce.revenueAvailable,false);
  assert.equal(liveAnalytics.payload.data.trends.messages.length,7);

  const fixedSnapshot=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"save_analytics_snapshot",label:"P0 verification snapshot",range_days:7},
  });
  assert.equal(fixedSnapshot.response.status,201);
  assert.equal(fixedSnapshot.payload.data.label,"P0 verification snapshot");
  const listedSnapshots=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"list_analytics_snapshots"},
  });
  assert.equal(listedSnapshots.response.status,200);
  assert.ok(listedSnapshots.payload.data.snapshots.some((item)=>item.id===fixedSnapshot.payload.data.id));
  const adminAudit=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"list_admin_audit"},
  });
  assert.equal(adminAudit.response.status,200);
  assert.ok(adminAudit.payload.data.entries.some((item)=>item.action==="analytics.snapshot_saved"));

  const unchangedPolicyVersion=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{
      action:"update_marketplace_settings",
      terms_version:marketplaceSettings.payload.data.terms_version,
      terms_text:marketplaceSettings.payload.data.terms_text+" Revised wording.",
    },
  });
  assert.equal(unchangedPolicyVersion.response.status,400);
  const consent={
    accepted_terms:true,
    accepted_privacy:true,
    terms_version:marketplaceSettings.payload.data.terms_version,
    privacy_version:marketplaceSettings.payload.data.privacy_version,
  };
  const unconsentedRegister=await jsonRequest("/api/auth/register",{
    method:"POST",
    body:{email:"unconsented@example.test",password:"Gicomm-Unconsented-2026!",display_name:"No Consent",username:"no_consent"},
  });
  assert.equal(unconsentedRegister.response.status,400);
  assert.equal(unconsentedRegister.payload.error.code,"POLICY_CONSENT_REQUIRED");

  const invalidOnboardingRegister=await jsonRequest("/api/auth/register",{
    method:"POST",
    body:{
      email:"invalid-onboarding@example.test",
      password:"Gicomm-Invalid-Onboarding-2026!",
      display_name:"Invalid Onboarding",
      username:"invalid_onboarding",
      favorite_categories:["not-a-real-category"],
      discovery_source:"unknown",
      ...consent,
    },
  });
  assert.equal(invalidOnboardingRegister.response.status,400);
  assert.equal(invalidOnboardingRegister.payload.error.code,"INVALID_ONBOARDING_PREFERENCES");

  const buyerRegister = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: {
      email: "buyer-test@example.test",
      password: "Gicomm-Buyer-Test-2026!",
      display_name: "Buyer Test",
      username: "buyer_test",
      account_type: "seller",
      favorite_categories:["applications","design-assets"],
      discovery_source:"social_media",
      ...consent,
    },
  });
  assert.equal(buyerRegister.response.status, 201);
  assert.equal(buyerRegister.payload.data.user.app_metadata.role, "buyer");
  const buyerCookie = buyerRegister.cookie;
  const buyerHealth=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:buyerCookie,body:{action:"get_system_health"},
  });
  assert.equal(buyerHealth.response.status,403);
  const buyerOnboarding=await jsonRequest("/api/profile/"+buyerRegister.payload.data.user.id,{cookie:buyerCookie});
  assert.equal(buyerOnboarding.response.status,200);
  assert.deepEqual(buyerOnboarding.payload.data.favorite_categories,["applications","design-assets"]);
  assert.equal(buyerOnboarding.payload.data.discovery_source,"social_media");
  const duplicateUsername = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "another-buyer@example.test", password: "Gicomm-Another-Buyer-2026!", display_name: "Another Buyer", username: "buyer_test", ...consent },
  });
  assert.equal(duplicateUsername.response.status, 409);
  assert.equal(duplicateUsername.payload.error.code, "USERNAME_EXISTS");

  const buyerProfileLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: "buyer-test@example.test", password: "Gicomm-Buyer-Test-2026!" },
  });
  assert.equal(buyerProfileLogin.response.status, 200);
  assert.equal(buyerProfileLogin.payload.data.user.app_metadata.role, "buyer");
  assert.equal(buyerProfileLogin.payload.data.user.email, "buyer-test@example.test");
  const buyerLoginCookie = buyerProfileLogin.cookie;

  const buyerCannotReadAdminAnalytics=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:buyerLoginCookie,body:{action:"get_admin_analytics",range_days:7},
  });
  assert.equal(buyerCannotReadAdminAnalytics.response.status,403);
  const buyerCannotChangePlatformControls=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:buyerLoginCookie,body:{action:"update_platform_controls",controls:{}},
  });
  assert.equal(buyerCannotChangePlatformControls.response.status,403);

  const buyerProfileUpdate = await jsonRequest("/api/profile/" + buyerProfileLogin.payload.data.user.id, {
    method: "PATCH",
    cookie: buyerLoginCookie,
    body: { display_name: "Buyer Test", bio: "Profile update through an authenticated session.", website_url: "https://example.test" },
  });
  assert.equal(buyerProfileUpdate.response.status, 200);
  assert.equal(buyerProfileUpdate.payload.data.bio, "Profile update through an authenticated session.");
  assert.deepEqual(buyerProfileUpdate.payload.data.favorite_categories,["applications","design-assets"]);
  const preferenceUpdate=await jsonRequest("/api/profile/"+buyerProfileLogin.payload.data.user.id,{
    method:"PATCH",cookie:buyerLoginCookie,
    body:{favorite_categories:["ebooks","games"],discovery_source:"friend"},
  });
  assert.equal(preferenceUpdate.response.status,200);
  assert.deepEqual(preferenceUpdate.payload.data.favorite_categories,["ebooks","games"]);
  assert.equal(preferenceUpdate.payload.data.discovery_source,"friend");
  const persistedPreferences=await jsonRequest("/api/profile/"+buyerProfileLogin.payload.data.user.id,{cookie:buyerLoginCookie});
  assert.deepEqual(persistedPreferences.payload.data.favorite_categories,["ebooks","games"]);
  assert.equal(persistedPreferences.payload.data.discovery_source,"friend");
  const invalidPreferenceUpdate=await jsonRequest("/api/profile/"+buyerProfileLogin.payload.data.user.id,{
    method:"PATCH",cookie:buyerLoginCookie,
    body:{favorite_categories:["ebooks","games","applications","design-assets"]},
  });
  assert.equal(invalidPreferenceUpdate.response.status,400);
  assert.equal(invalidPreferenceUpdate.payload.error.code,"INVALID_ONBOARDING_PREFERENCES");
  const unchangedPreferences=await jsonRequest("/api/profile/"+buyerProfileLogin.payload.data.user.id,{cookie:buyerLoginCookie});
  assert.deepEqual(unchangedPreferences.payload.data.favorite_categories,["ebooks","games"]);
  assert.equal(unchangedPreferences.payload.data.discovery_source,"friend");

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
  assert.equal(allCategories.payload.data.length,12,"The public marketplace must expose six product and six service categories.");
  const categorySlugs = new Set(allCategories.payload.data.map((category) => category.slug));
  for (const slug of ["applications","ebooks","design-assets","games","music-audio","films-media","design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]) {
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

  const unsupportedExchangeBase=await jsonRequest("/api/exchange-rates?base=EUR");
  assert.equal(unsupportedExchangeBase.response.status,400,"Only IDR base exchange rates should be exposed");

  const missingSellerMotivations=await jsonRequest("/api/seller/application",{
    method:"POST",cookie:buyerCookie,body:{
      store_name:"Buyer Test Studio",
      business_description:"We create original digital design resources and online creative services for small businesses.",
      category_ids:[allCategories.payload.data[0].id],
      experience_level:"some_experience",
      payout_method:"configure_later",
      accepted_seller_policy:true,
      seller_policy_version:marketplaceSettings.payload.data.seller_policy_version,
    },
  });
  assert.equal(missingSellerMotivations.response.status,400,"Seller applications must include at least one valid motivation");

  const missingSellerConsent=await jsonRequest("/api/seller/application",{
    method:"POST",
    cookie:buyerCookie,
    body:{
      store_name:"Buyer Test Studio",
      business_description:"We create original digital design resources and online creative services for small businesses.",
      category_ids:[allCategories.payload.data[0].id],
      motivation_codes:["sell_digital_products","monetize_skills"],
      experience_level:"some_experience",
      payout_method:"configure_later",
      accepted_seller_policy:true,
      seller_policy_version:"stale-version",
    },
  });
  assert.equal(missingSellerConsent.response.status,400);
  const submittedApplication=await jsonRequest("/api/seller/application",{
    method:"POST",
    cookie:buyerCookie,
    body:{
      store_name:"Buyer Test Studio",
      business_description:"We create original digital design resources and online creative services for small businesses.",
      category_ids:[allCategories.payload.data[0].id],
      motivation_codes:["sell_digital_products","monetize_skills"],
      experience_level:"some_experience",
      payout_method:"configure_later",
      accepted_seller_policy:true,
      seller_policy_version:marketplaceSettings.payload.data.seller_policy_version,
    },
  });
  assert.equal(submittedApplication.response.status,201);
  assert.equal(submittedApplication.payload.data.status,"pending");
  const pendingApplication=await jsonRequest("/api/seller/application",{cookie:buyerCookie});
  assert.equal(pendingApplication.payload.data.status,"pending");
  assert.deepEqual(pendingApplication.payload.data.motivation_codes,["sell_digital_products","monetize_skills"]);
  assert.equal(pendingApplication.payload.data.experience_level,"some_experience");
  assert.equal(pendingApplication.payload.data.payout_method,"configure_later");
  const duplicatePendingApplication=await jsonRequest("/api/seller/application",{
    method:"POST",cookie:buyerCookie,body:{
      store_name:"Buyer Test Studio",
      business_description:"We create original digital design resources and online creative services for small businesses.",
      category_ids:[allCategories.payload.data[0].id],
      motivation_codes:["sell_digital_products","monetize_skills"],
      experience_level:"some_experience",
      payout_method:"configure_later",
      accepted_seller_policy:true,
      seller_policy_version:marketplaceSettings.payload.data.seller_policy_version,
    },
  });
  assert.equal(duplicatePendingApplication.response.status,409);
  const pendingRole=await jsonRequest("/api/auth/me",{cookie:buyerCookie});
  assert.equal(pendingRole.payload.user.app_metadata.role,"buyer");
  const applicationList=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"list_seller_applications"},
  });
  assert.equal(applicationList.response.status,200);
  assert.equal(applicationList.payload.data.applications.length,1);
  assert.deepEqual(applicationList.payload.data.applications[0].motivation_codes,["sell_digital_products","monetize_skills"]);
  const rejectedApplication=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{
      action:"review_seller_application",
      application_id:submittedApplication.payload.data.id,
      decision:"reject",
      review_note:"Please clarify your digital delivery workflow.",
    },
  });
  assert.equal(rejectedApplication.response.status,200);
  const rejectedDetails=await jsonRequest("/api/seller/application",{cookie:buyerCookie});
  assert.equal(rejectedDetails.payload.data.status,"rejected");
  const reapply=await jsonRequest("/api/seller/application",{
    method:"POST",cookie:buyerCookie,body:{
      store_name:"Buyer Test Studio",
      business_description:"We create original digital design resources and online creative services for small businesses.",
      category_ids:[allCategories.payload.data[0].id],
      motivation_codes:["sell_digital_products","monetize_skills"],
      experience_level:"some_experience",
      payout_method:"configure_later",
      accepted_seller_policy:true,
      seller_policy_version:marketplaceSettings.payload.data.seller_policy_version,
    },
  });
  assert.equal(reapply.response.status,201);
  const approvedApplication=await jsonRequest("/api/functions/gicomm-admin",{
    method:"POST",cookie:adminCookie,body:{action:"review_seller_application",application_id:reapply.payload.data.id,decision:"approve"},
  });
  assert.equal(approvedApplication.response.status,200);
  const promotedUser=await jsonRequest("/api/auth/me",{cookie:buyerCookie});
  assert.equal(promotedUser.payload.user.app_metadata.role,"seller");
  const sellerId=buyerRegister.payload.data.user.id;
  const sellerCookie=buyerCookie;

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

  const catalogBuyer = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "catalog-buyer@example.test", password: "Gicomm-Catalog-Buyer-2026!", display_name: "Catalog Buyer", username: "catalog_buyer", ...consent },
  });
  assert.equal(catalogBuyer.response.status, 201);
  const contacts=await jsonRequest("/api/messages/contacts?q=catalog",{cookie:buyerLoginCookie});
  assert.equal(contacts.response.status,200);
  assert.equal(contacts.payload.data.some((contact)=>contact.id===catalogBuyer.payload.data.user.id),true);

  const noMessageAuth=await jsonRequest("/api/messages/conversations");
  assert.equal(noMessageAuth.response.status,401);
  const conversation=await jsonRequest("/api/messages/conversations",{
    method:"POST",cookie:buyerLoginCookie,
    body:{recipient_id:catalogBuyer.payload.data.user.id},
  });
  assert.equal(conversation.response.status,201);
  const conversationId=conversation.payload.data.id;

  const testPng=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0c8AAAAASUVORK5CYII=","base64");
  const uploadImage=async(viewMode)=> {
    const response=await fetch(base+"/api/messages/conversations/"+conversationId+"/attachments",{
      method:"POST",
      headers:{"Cookie":buyerLoginCookie,"Content-Type":"image/png","X-Gicomm-View-Mode":viewMode},
      body:testPng,
    });
    return {response,payload:await response.json()};
  };
  const onceImage=await uploadImage("once");
  assert.equal(onceImage.response.status,201);
  assert.equal(onceImage.payload.data.attachments[0].view_mode,"once");
  const onceImageId=onceImage.payload.data.attachments[0].id;
  const onceFirstView=await fetch(base+"/api/messages/attachments/"+onceImageId+"/content",{headers:{Cookie:catalogBuyer.cookie}});
  assert.equal(onceFirstView.status,200);
  assert.match(onceFirstView.headers.get("cache-control"),/no-store/);
  assert.ok((await onceFirstView.arrayBuffer()).byteLength>0);
  const onceSecondView=await fetch(base+"/api/messages/attachments/"+onceImageId+"/content",{headers:{Cookie:catalogBuyer.cookie}});
  assert.equal(onceSecondView.status,410);
  const senderStillCanRead=await fetch(base+"/api/messages/attachments/"+onceImageId+"/content",{headers:{Cookie:buyerLoginCookie}});
  assert.equal(senderStillCanRead.status,200);
  await senderStillCanRead.arrayBuffer();
  const adminCannotRead=await fetch(base+"/api/messages/attachments/"+onceImageId+"/content",{headers:{Cookie:adminCookie}});
  assert.equal(adminCannotRead.status,404);

  const twiceImage=await uploadImage("twice");
  assert.equal(twiceImage.response.status,201);
  const twiceImageId=twiceImage.payload.data.attachments[0].id;
  for(let view=0;view<2;view++) {
    const response=await fetch(base+"/api/messages/attachments/"+twiceImageId+"/content",{headers:{Cookie:catalogBuyer.cookie}});
    assert.equal(response.status,200);
    await response.arrayBuffer();
  }
  const thirdView=await fetch(base+"/api/messages/attachments/"+twiceImageId+"/content",{headers:{Cookie:catalogBuyer.cookie}});
  assert.equal(thirdView.status,410);

  for(const mode of ["spoiler","full"]) {
    const uploaded=await uploadImage(mode);
    assert.equal(uploaded.response.status,201);
    const attachmentId=uploaded.payload.data.attachments[0].id;
    for(let view=0;view<2;view++) {
      const response=await fetch(base+"/api/messages/attachments/"+attachmentId+"/content",{headers:{Cookie:catalogBuyer.cookie}});
      assert.equal(response.status,200);
      await response.arrayBuffer();
    }
  }
  const unsupportedImage=await fetch(base+"/api/messages/conversations/"+conversationId+"/attachments",{
    method:"POST",headers:{"Cookie":buyerLoginCookie,"Content-Type":"application/pdf","X-Gicomm-View-Mode":"full"},body:Buffer.from("not an image"),
  });
  assert.equal(unsupportedImage.status,415);
  const invalidViewMode=await fetch(base+"/api/messages/conversations/"+conversationId+"/attachments",{
    method:"POST",headers:{"Cookie":buyerLoginCookie,"Content-Type":"image/png","X-Gicomm-View-Mode":"unlimited"},body:testPng,
  });
  assert.equal(invalidViewMode.status,400);
  const duplicateConversation=await jsonRequest("/api/messages/conversations",{
    method:"POST",cookie:buyerLoginCookie,
    body:{recipient_id:catalogBuyer.payload.data.user.id},
  });
  assert.equal(duplicateConversation.response.status,200);
  assert.equal(duplicateConversation.payload.data.id,conversationId);

  const unsafeMessage=await jsonRequest("/api/messages/conversations/"+conversationId+"/messages",{
    method:"POST",cookie:buyerLoginCookie,
    body:{body:"Please open javascript:alert(1)"},
  });
  assert.equal(unsafeMessage.response.status,400);
  assert.equal(unsafeMessage.payload.error.code,"UNSAFE_MESSAGE_LINK");
  const unsafeHttpLink=await jsonRequest("/api/messages/conversations/"+conversationId+"/messages",{
    method:"POST",cookie:buyerLoginCookie,
    body:{body:"http://example.com should not be sent"},
  });
  assert.equal(unsafeHttpLink.response.status,400);

  const sentMessage=await jsonRequest("/api/messages/conversations/"+conversationId+"/messages",{
    method:"POST",cookie:buyerLoginCookie,
    body:{body:"Halo, apakah listing ini masih tersedia?"},
  });
  assert.equal(sentMessage.response.status,201);
  const friendInbox=await jsonRequest("/api/messages/conversations",{cookie:catalogBuyer.cookie});
  assert.equal(friendInbox.response.status,200);
  assert.equal(friendInbox.payload.data[0].id,conversationId);
  assert.equal(friendInbox.payload.data[0].unread_count,5);
  const friendThread=await jsonRequest("/api/messages/conversations/"+conversationId+"/messages",{cookie:catalogBuyer.cookie});
  assert.equal(friendThread.response.status,200);
  const textMessage=friendThread.payload.data.find((message)=>message.body==="Halo, apakah listing ini masih tersedia?");
  assert.ok(textMessage);
  const imageMessage=friendThread.payload.data.find((message)=>message.attachments?.length);
  assert.ok(imageMessage);
  assert.equal(imageMessage.attachments[0].mime_type,"image/png");
  assert.equal(imageMessage.attachments[0].view_mode,"once");
  const reported=await jsonRequest("/api/messages/messages/"+sentMessage.payload.data.id+"/report",{
    method:"POST",cookie:catalogBuyer.cookie,body:{reason:"scam",detail:"Testing the reporting flow."},
  });
  assert.equal(reported.response.status,201);
  const blocked=await jsonRequest("/api/messages/conversations/"+conversationId+"/block",{
    method:"POST",cookie:catalogBuyer.cookie,body:{},
  });
  assert.equal(blocked.response.status,200);
  const blockedSend=await jsonRequest("/api/messages/conversations/"+conversationId+"/messages",{
    method:"POST",cookie:buyerLoginCookie,body:{body:"This should not be delivered."},
  });
  assert.equal(blockedSend.response.status,403);
  const archive=await jsonRequest("/api/messages/conversations/"+conversationId+"/archive",{
    method:"POST",cookie:catalogBuyer.cookie,body:{},
  });
  assert.equal(archive.response.status,200);
  const publicProfile=await jsonRequest("/api/profile/"+buyerRegister.payload.data.user.id,{cookie:catalogBuyer.cookie});
  assert.equal(publicProfile.response.status,200);
  assert.equal(Object.hasOwn(publicProfile.payload.data,"favorite_categories"),false);
  assert.equal(Object.hasOwn(publicProfile.payload.data,"discovery_source"),false);

  const buyerAttempt = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: catalogBuyer.cookie,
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

  const validReview = await jsonRequest("/api/data/product_reviews", {
    method:"POST",cookie:catalogBuyer.cookie,
    body:{action:"insert",returning:true,payload:{product_id:productId,rating:5,title:"Clear and useful",body:"The listing details are clear and the product information is easy to understand."}},
  });
  assert.equal(validReview.response.status,201);
  assert.equal(validReview.payload.data.is_verified_purchase,0);
  assert.equal(validReview.payload.data.status,"published");

  const visibleReviews = await jsonRequest("/api/data/product_reviews", {
    method:"POST",body:{action:"select",columns:"id,product_id,rating,title,body,status,is_verified_purchase,created_at,updated_at",filters:[{column:"product_id",op:"eq",value:productId},{column:"status",op:"eq",value:"published"}]},
  });
  assert.equal(visibleReviews.response.status,200);
  assert.equal(visibleReviews.payload.data.length,1);
  assert.equal(visibleReviews.payload.data[0].author,"Catalog Buyer");

  const duplicateReview = await jsonRequest("/api/data/product_reviews", {
    method:"POST",cookie:catalogBuyer.cookie,
    body:{action:"insert",payload:{product_id:productId,rating:4,title:"Another review",body:"This account has already reviewed this listing."}},
  });
  assert.equal(duplicateReview.response.status,409);
  assert.equal(duplicateReview.payload.error.code,"REVIEW_ALREADY_EXISTS");

  const sellerSelfReview = await jsonRequest("/api/data/product_reviews", {
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",payload:{product_id:productId,rating:5,title:"My own product",body:"This seller must not review their own listing."}},
  });
  assert.equal(sellerSelfReview.response.status,403);

  const threateningReview = await jsonRequest("/api/data/product_reviews", {
    method:"POST",cookie:catalogBuyer.cookie,
    body:{action:"insert",payload:{product_id:productId,rating:5,title:"Threat",body:"Saya akan membunuh kamu jika tidak setuju."}},
  });
  assert.equal(threateningReview.response.status,422);
  assert.equal(threateningReview.payload.error.code,"CONTENT_REVIEW_REQUIRED");

  const forgedReviewer = await jsonRequest("/api/data/product_reviews", {
    method:"POST",cookie:catalogBuyer.cookie,
    body:{action:"insert",payload:{product_id:productId,reviewer_id:sellerId,rating:5,title:"Forged",body:"Trying to post as a different account."}},
  });
  assert.equal(forgedReviewer.response.status,400);

  const threateningProduct = await jsonRequest("/api/data/products", {
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",payload:{product_type_id:types.payload.data[0].id,category_id:categories.payload.data[0].id,title:"Threatening listing",slug:"threatening-listing",description:"Saya akan membunuh kamu jika tidak membeli.",price:1000}},
  });
  assert.equal(threateningProduct.response.status,422);
  assert.equal(threateningProduct.payload.error.code,"CONTENT_REVIEW_REQUIRED");

  const detailsDraft = await jsonRequest("/api/data/products", {
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",returning:true,payload:{
      product_type_id:types.payload.data[0].id,
      category_id:categories.payload.data[0].id,
      title:"Product Details Test Draft",
      slug:"product-details-test-draft",
      description:"A separate draft used to validate seller product details.",
      price:1000,
    }},
  });
  assert.equal(detailsDraft.response.status,201);
  const detailsProductId=detailsDraft.payload.data.id;

  const threateningDetails = await jsonRequest("/api/data/product_details", {
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",payload:{product_id:detailsProductId,tagline:"Saya akan membunuh kamu",highlights:[],included_files:[{path:"Source/Root/Leaf.fig",name:"Leaf.fig",detail:"Figma"}]}},
  });
  assert.equal(threateningDetails.response.status,422);
  assert.equal(threateningDetails.payload.error.code,"CONTENT_REVIEW_REQUIRED");

  const safeDetails = await jsonRequest("/api/data/product_details", {
    method:"POST",cookie:sellerCookie,
    body:{action:"insert",payload:{product_id:detailsProductId,tagline:"A clear digital product listing",highlights:["Simple structure"],included_files:[{path:"Source/Components/Button.fig",name:"Button.fig",detail:"Figma, 18 MB"}]}},
  });
  assert.equal(safeDetails.response.status,201);
  const storedDetails = await jsonRequest("/api/data/product_details", {
    method:"POST",cookie:sellerCookie,body:{action:"select",columns:"product_id,included_files_json",filters:[{column:"product_id",op:"eq",value:detailsProductId}]},
  });
  assert.equal(storedDetails.response.status,200);
  const manifest=JSON.parse(storedDetails.payload.data[0].included_files_json);
  assert.equal(manifest[0].path,"Source/Components/Button.fig");
  assert.equal(manifest[0].name,"Button.fig");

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

  const guestWishlist = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    body: { action: "select", columns: "user_id,product_id" },
  });
  assert.equal(guestWishlist.response.status, 401);
  const otherAccountCannotDeleteBuyerWishlist = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: adminCookie,
    body: {
      action: "delete",
      filters: [
        { column: "user_id", op: "eq", value: buyerRegister.payload.data.user.id },
        { column: "product_id", op: "eq", value: productId },
      ],
    },
  });
  assert.equal(otherAccountCannotDeleteBuyerWishlist.response.status, 200);
  assert.equal(otherAccountCannotDeleteBuyerWishlist.payload.count, 0);
  const buyerWishlistAfterCrossAccountDelete = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "select", columns: "user_id,product_id" },
  });
  assert.equal(buyerWishlistAfterCrossAccountDelete.payload.data.length, 1);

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

  const guestPaymentMethods=await jsonRequest("/api/commerce/payment-methods");
  assert.equal(guestPaymentMethods.response.status,401);
  assert.equal(guestPaymentMethods.payload.error.code,"AUTH_REQUIRED");
  const guestCheckout=await jsonRequest("/api/commerce/checkout",{
    method:"POST",body:{product_id:"b65d18de-7dc5-4f64-8d93-9f3fa6552e5f"},
  });
  assert.equal(guestCheckout.response.status,401);
  assert.equal(guestCheckout.payload.error.code,"AUTH_REQUIRED");

  const buyerPaymentMethods=await jsonRequest("/api/commerce/payment-methods",{cookie:buyerLogin.cookie});
  assert.equal(buyerPaymentMethods.response.status,200);
  assert.equal(buyerPaymentMethods.payload.data.environment,"sandbox");
  assert.ok(buyerPaymentMethods.payload.data.methods.some((method)=>method.code==="gopay"));
  assert.ok(buyerPaymentMethods.payload.data.methods.some((method)=>method.code==="bca_va"));
  assert.equal(buyerPaymentMethods.payload.data.checkout_enabled,false);

  const disabledSandboxCheckout=await jsonRequest("/api/commerce/checkout",{
    method:"POST",cookie:buyerLogin.cookie,body:{product_id:"b65d18de-7dc5-4f64-8d93-9f3fa6552e5f"},
  });
  assert.equal(disabledSandboxCheckout.response.status,503);
  assert.equal(disabledSandboxCheckout.payload.error.code,"PAYMENT_SANDBOX_NOT_CONFIGURED");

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
