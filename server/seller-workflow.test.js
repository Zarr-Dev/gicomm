import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const feedHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const feedScript = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
const overviewCss = await readFile(new URL("../css/product-overview.css", import.meta.url), "utf8");
const currencyScript = await readFile(new URL("../js/components/currency.js", import.meta.url), "utf8");
const onboardingHtml = await readFile(new URL("../seller-onboarding.html", import.meta.url), "utf8");
const onboardingScript = await readFile(new URL("../js/pages/seller-onboarding.js", import.meta.url), "utf8");
const sellerHtml = await readFile(new URL("../seller.html", import.meta.url), "utf8");
const sellerScript = await readFile(new URL("../js/pages/seller.js", import.meta.url), "utf8");
const backend = await readFile(new URL("./index.js", import.meta.url), "utf8");
const database = await readFile(new URL("./db.js", import.meta.url), "utf8");
const adapter = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");
const vercel = await readFile(new URL("../vercel.json", import.meta.url), "utf8");

test("feed cards open one complete product overview instead of a Quick View action", () => {
  assert.match(feedHtml, /id="productOverviewDialog"/);
  assert.match(feedHtml, /id="productOverviewContent"/);
  assert.match(feedScript, /data-open-product=/);
  assert.match(feedScript, /function openProductOverview\(productId\)/);
  assert.match(feedScript, /market-overview-description/);
  assert.match(feedScript, /market-overview-creator-bio/);
  assert.match(feedScript, /market-overview-facts/);
  assert.match(feedScript, /market-overview-full-link/);
  assert.doesNotMatch(feedScript, /Quick View/i);
  assert.match(overviewCss, /\.market-product-price\s*\{[^}]*font-size:\s*17px/s);
  assert.match(overviewCss, /\.market-overview-price\s*\{[^}]*font:[^}]*34px/s);
});

test("IDR and USD display uses a server-proxied exchange rate and a live preference", () => {
  assert.match(feedHtml, /id="currencyPreference"/);
  assert.match(sellerHtml, /id="sellerCurrencyPreference"/);
  assert.match(currencyScript, /gicomm-display-currency/);
  assert.match(currencyScript, /gicomm:currencychange/);
  assert.match(currencyScript, /new Intl\.NumberFormat/);
  assert.match(currencyScript, /\/api\/exchange-rates\?base=IDR/);
  assert.match(backend, /https:\/\/open\.er-api\.com\/v6\/latest\/IDR/);
  assert.match(feedScript, /bindCurrencyControl\("currencyPreference"/);
});

test("Seller onboarding converts the authenticated Buyer account without a second registration", () => {
  assert.match(onboardingHtml, /id="sellerOnboardingForm"/);
  assert.match(onboardingHtml, /name="store_name"/);
  assert.match(onboardingHtml, /name="bio"/);
  assert.match(onboardingHtml, /id="sellerCategoryOptions"/);
  assert.match(onboardingHtml, /name="motivation"/);
  assert.match(onboardingHtml, /sellerAcceptTerms/);
  assert.match(onboardingScript, /platform\.auth\.applyAsSeller/);
  assert.match(adapter, /async applyAsSeller\(details\)/);
  assert.match(backend, /requireRole\(user,\["buyer"\]\)/);
  assert.match(backend, /accepted_terms_version/);
  assert.match(backend, /UPDATE users SET role='seller'/);
  assert.match(database, /CREATE TABLE IF NOT EXISTS seller_profiles/);
  assert.match(database, /CREATE TABLE IF NOT EXISTS seller_applications/);
  assert.doesNotMatch(onboardingHtml, /name=["'](?:card|wallet|bank_account|card_number|wallet_password)["']/i);
});

test("Seller dashboard is role-gated and provides draft, review, and listing management", () => {
  assert.match(sellerHtml, /id="sellerStatDrafts"/);
  assert.match(sellerHtml, /id="sellerStatReview"/);
  assert.match(sellerHtml, /id="sellerStatPublished"/);
  assert.match(sellerHtml, /id="sellerProductDialog"/);
  assert.match(sellerScript, /role !== "seller"/);
  assert.match(sellerScript, /status: "draft"/);
  assert.match(sellerScript, /status: "pending_review"/);
  assert.match(sellerScript, /data-seller-edit/);
  assert.match(sellerScript, /data-seller-submit/);
  assert.match(vercel, /seller-onboarding/);
  assert.match(vercel, /\/seller/);
});
