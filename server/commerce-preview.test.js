import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const marketplaceHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const marketplaceScript = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
const productHtml = await readFile(new URL("../product.html", import.meta.url), "utf8");
const productScript = await readFile(new URL("../js/pages/product.js", import.meta.url), "utf8");
const commerceScript = await readFile(new URL("../js/components/commerce-preview.js", import.meta.url), "utf8");
const experienceCss = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
const productCss = await readFile(new URL("../css/product-catalog.css", import.meta.url), "utf8");

test("selecting a complete marketplace product card opens its full overview dialog and keeps a direct-page fallback", () => {
  assert.match(marketplaceScript, /data-product-overview/);
  assert.match(marketplaceScript, /openProductOverview\(card\.dataset\.productOverview\)/);
  assert.match(marketplaceScript, /commercePreview\.openProductPreview/);
  assert.match(marketplaceScript, /const href="product\.html\?id="/);
  assert.doesNotMatch(marketplaceScript, /Quick view/i);
  const overview = commerceScript.slice(
    commerceScript.indexOf("function showProduct()"),
    commerceScript.indexOf("function showCheckout", commerceScript.indexOf("function showProduct()"))
  );
  assert.match(overview, /Product overview/);
  assert.match(overview, /slice\(0,3\)/);
  assert.match(overview, /Key highlights/);
  assert.match(overview, /View full details/);
  assert.doesNotMatch(overview, /What is included|System requirements|Compatibility|Supported languages|Product information|commerce-product-gallery/);
  assert.match(marketplaceScript, /columns:"tagline,highlights"/);
  assert.match(marketplaceScript, /slice\(0,3\)/);
  assert.match(productScript, /requirements:parseList\(state\.details\.requirements(?:\?\?state\.details\.requirements_json)?\)/);
  assert.match(productScript, /compatibility:parseList\(state\.details\.compatibility(?:\?\?state\.details\.compatibility_json)?\)/);
  assert.match(productScript, /included_files:parseList\(state\.details\.included_files(?:\?\?state\.details\.included_files_json)?\)/);
});

test("marketplace header uses a subtle transparent liquid-glass treatment in both themes", () => {
  assert.match(experienceCss, /\.market-header-marketplace::before/);
  assert.match(experienceCss, /backdrop-filter: blur\(13px\) saturate\(155%\)/);
  const liquidHeader = experienceCss.slice(experienceCss.lastIndexOf("/* Marketplace header:"));
  assert.match(liquidHeader, /position:\s*sticky/);
  assert.match(liquidHeader, /top:\s*0/);
  assert.match(liquidHeader, /z-index:\s*80/);
  assert.match(experienceCss, /body\.dark \.market-header-marketplace/);
  assert.match(experienceCss, /\.market-header-marketplace\.is-compact[\s\S]*?backdrop-filter: blur\(16px\) saturate\(165%\)/);
  assert.match(marketplaceHtml, /gicomm-experience\.css\?v=13/);
  assert.doesNotMatch(marketplaceScript, /initMarketplaceHeaderScroll/);
  assert.match(marketplaceScript, /sortMarketplaceProducts\(/);
});

test("marketplace product overview stays compact and leaves specifications to full details", () => {
  const overview = commerceScript.slice(
    commerceScript.indexOf("function showProduct()"),
    commerceScript.indexOf("function showCheckout", commerceScript.indexOf("function showProduct()"))
  );
  assert.match(overview, /slice\(0,3\)/);
  assert.match(experienceCss, /commerce-product-overview \.commerce-product-summary/);
  assert.match(experienceCss, /-webkit-line-clamp: 3/);
  assert.match(overview, /product\.html\?id=/);
});

test("checkout flow gates guests, uses the provider-hosted sandbox, and has no fake completion state", () => {
  assert.match(commerceScript, /setProgress\("product"\)/);
  assert.match(commerceScript, /setProgress\("checkout"\)/);
  assert.match(commerceScript, /async function startCheckout\(/);
  assert.match(commerceScript, /platform\.auth\.getUser\(\)/);
  assert.match(commerceScript, /signInBeforeCheckout\(\)/);
  assert.match(commerceScript, /data-commerce-action="pay"/);
  assert.match(commerceScript, /data-commerce-action="back"/);
  assert.doesNotMatch(commerceScript, /setProgress\("complete"\)|data-commerce-action="finish"/);
});

test("checkout never simulates payment completion and only opens a verified provider session", () => {
  assert.match(commerceScript, /platform\.commerce\.createCheckout\(product\.id\)/);
  assert.match(commerceScript, /app\\.sandbox\\.midtrans\\.com/);
  assert.match(commerceScript, /verified provider notification/);
  assert.match(commerceScript, /Gicomm never asks for or stores your bank sign-in/);
  assert.match(commerceScript, /checkout_enabled/);
  assert.doesNotMatch(commerceScript, /Complete preview|showComplete\(/i);
  assert.doesNotMatch(commerceScript, /paymentIntent|createOrder/);
});

test("product detail page enters the same checkout preview without disabling its CTA", () => {
  assert.match(productHtml, /id="productBuyNow"/);
  assert.match(productHtml, />Continue to checkout <span aria-hidden="true">→<\/span><\/button>/);
  assert.doesNotMatch(productHtml, /id="productBuyNow"[^>]*disabled/);
  assert.match(productScript, /commercePreview\.openProductPreview\(\{[\s\S]*?category_name:state\.product\.category_name,[\s\S]*?\},\{startAtCheckout:true\}\)/);
  assert.match(productScript, /new URLSearchParams\(window\.location\.search\)\.get\("checkout"\)/);
});

test("marketplace content frame is centered independently of header and footer", () => {
  const contentFrame = (experienceCss.split("/* Marketplace content frame:")[1] || "").split("/* Marketplace header:")[0];
  assert.match(contentFrame, /--gicomm-market-content-width:\s*1240px/);
  assert.match(contentFrame, /#mainContent > \.market-campaigns/);
  assert.match(contentFrame, /margin-inline:\s*auto/);
  assert.doesNotMatch(contentFrame, /\.market-header-marketplace|\.market-footer-main|\.market-footer-bottom/);
});

test("checkout preview has reduced-motion support and responsive layouts", () => {
  assert.match(experienceCss, /\.commerce-product-layout,\s*\.commerce-checkout-layout\s*\{\s*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(experienceCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.commerce-preview-dialog\s*\*/);
});

test("product preview dialog animates stage changes and closes accessibly", () => {
  assert.match(commerceScript, /stage\.setAttribute\("aria-live",\s*"polite"\)/);
  assert.match(commerceScript, /function setStageContent\(/);
  assert.match(commerceScript, /function closeDialog\(/);
  assert.match(commerceScript, /addEventListener\("cancel"/);
  assert.match(commerceScript, /prefers-reduced-motion:\s*reduce/);
  assert.match(experienceCss, /\.commerce-preview-dialog\[open\][\s\S]*animation:\s*commerce-dialog-enter/);
  assert.match(experienceCss, /\.commerce-preview-dialog\.is-closing[\s\S]*animation:\s*commerce-dialog-exit/);
  assert.match(experienceCss, /\.commerce-preview-stage\.is-entering\s*>\s*:first-child/);
});

test("product detail gallery and controls support keyboard and active feedback", () => {
  assert.match(productScript, /productMediaThumbs"\)\.addEventListener\("keydown"/);
  assert.match(productScript, /button\.classList\.toggle\("is-saved",state\.saved\)/);
  assert.match(productScript, /panel\.setAttribute\("aria-hidden",String\(!active\)\)/);
  assert.match(productScript, /tab\.scrollIntoView\(/);
  assert.match(experienceCss, /body\.storefront \.market-product-actions a:hover/);
  assert.match(productCss, /\.product-media-stage\.is-updating/);
  assert.match(productCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});


test("product page header, information tabs, and complete footer use a responsive layout", () => {
  assert.match(productHtml, /product-market-header/);
  assert.match(productHtml, /class="product-tab-list"/);
  assert.match(productHtml, /class="market-footer product-market-footer"/);
  assert.match(productHtml, /class="market-footer-main"/);
  assert.match(productHtml, /class="market-footer-bottom"/);
  assert.match(productHtml, /data-product-footer-tab="gallery"/);
  assert.match(productScript, /product-market-footer"\)\?\.addEventListener\("click"/);
  assert.match(productScript, /updateTab\(tab\)/);
  assert.match(productCss, /box-sizing:\s*border-box/);
  assert.match(productCss, /@media\s*\(max-width:\s*760px\)/);
  assert.match(productCss, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(productCss, /@media\s*\(orientation:\s*landscape\)\s*and\s*\(max-height:\s*560px\)/);
  assert.match(productCss, /env\(safe-area-inset-bottom\)/);
  assert.match(productCss, /\.product-full-description \{[\s\S]*?font-size:\s*14px/);
  assert.match(productCss, /body\.product-detail-page \.market-footer-main/);
});

test("product route keeps the marketplace theme and assets consistent", () => {
  assert.match(productHtml, /gicomm-butterfly\.png/);
  assert.match(productHtml, /css\/gicomm-experience\.css\?v=7/);
  assert.match(productHtml, /css\/product-catalog\.css\?v=\d+/);
  assert.match(productHtml, /product\.js\?v=5/);
  assert.match(productCss, /body\.dark\.product-detail-page/);
  assert.match(productCss, /\.product-tab-list button\[aria-selected="true"\]/);
});
