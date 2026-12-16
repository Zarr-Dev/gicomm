import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const marketplaceHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const marketplaceScript = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
const productHtml = await readFile(new URL("../product.html", import.meta.url), "utf8");
const productScript = await readFile(new URL("../js/pages/product.js", import.meta.url), "utf8");
const commerceScript = await readFile(new URL("../js/components/commerce-preview.js", import.meta.url), "utf8");
const experienceCss = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");

test("marketplace product links open the preview dialog while retaining a direct-page fallback", () => {
  assert.match(marketplaceScript, /data-preview-product/);
  assert.match(marketplaceScript, /commercePreview\.openProductPreview/);
  assert.match(marketplaceScript, /const href="product\.html\?id="/);
  assert.match(commerceScript, /View full details/);
});

test("checkout preview has product, checkout, and completion stages", () => {
  assert.match(commerceScript, /setProgress\("product"\)/);
  assert.match(commerceScript, /setProgress\("checkout"\)/);
  assert.match(commerceScript, /setProgress\("complete"\)/);
  assert.match(commerceScript, /data-commerce-action="finish"/);
  assert.match(commerceScript, /data-commerce-action="back"/);
});

test("checkout preview clearly avoids creating real orders or processing payments", () => {
  assert.match(commerceScript, /does not create orders/);
  assert.match(commerceScript, /No transaction was created/);
  assert.match(commerceScript, /Payment status/);
  assert.match(commerceScript, /Not processed/);
  assert.doesNotMatch(commerceScript, /fetch\s*\(|XMLHttpRequest|paymentIntent|createOrder/);
});

test("product detail page enters the same checkout preview without disabling its CTA", () => {
  assert.match(productHtml, /id="productBuyNow"/);
  assert.match(productHtml, />Continue to checkout <span aria-hidden="true">→<\/span><\/button>/);
  assert.doesNotMatch(productHtml, /id="productBuyNow"[^>]*disabled/);
  assert.match(productScript, /commercePreview\.openProductPreview\(\{[\s\S]*?category_name:state\.product\.category_name,[\s\S]*?\},\{startAtCheckout:true\}\)/);
});

test("marketplace content frame is centered independently of header and footer", () => {
  const contentFrame = experienceCss.split("/* Marketplace content frame:")[1] || "";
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
  assert.match(await readFile(new URL("../css/product-catalog.css", import.meta.url), "utf8"), /\.product-media-stage\.is-updating/);
  assert.match(await readFile(new URL("../css/product-catalog.css", import.meta.url), "utf8"), /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
