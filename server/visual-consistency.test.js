import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

const pages = [
  "index.html", "dashboard.html", "explore.html", "profile.html",
  "login.html", "signup.html", "wishlist.html", "messages.html",
  "admin.html", "product.html", "search.html", "policies.html",
  "payment-result.html",
];

test("all primary Gicomm surfaces load one shared brand and typography refinement last", async () => {
  for (const path of pages) {
    const html = await read(path);
    assert.ok(html.includes('href="css/visual-consistency.css?v=1"'), path + " misses the shared visual layer");
    assert.ok(html.includes('src="/assets/gicomm-butterfly.png"'), path + " uses a different brand mark");
    assert.ok(html.includes('rel="icon" type="image/png" href="/assets/gicomm-butterfly.png"'), path + " misses the common favicon");
  }
});

test("brand lockup uses one optical size, lowercase wordmark, and the same butterfly asset", async () => {
  const [dashboard, policies, css] = await Promise.all([
    read("dashboard.html"), read("policies.html"), read("css/visual-consistency.css"),
  ]);
  assert.match(dashboard, /<span>gicomm<\/span>/);
  assert.match(policies, /<span>gicomm<\/span>/);
  assert.match(css, /body \.market-brand-icon/);
  assert.match(css, /body \.brand-icon/);
  assert.match(css, /width: 36px/);
  assert.match(css, /font: 800 20px\/1 var\(--gicomm-display-font\)/);
  assert.match(css, /body \.auth-brand/);
});

test("category rail has no panel, linear band, or rectangular card background", async () => {
  const css = await read("css/home-category-discovery.css");
  const minimal = css.slice(css.indexOf("/* Minimal category strip"));
  assert.match(minimal, /background: transparent !important/);
  assert.match(minimal, /border: 0 !important/);
  assert.match(minimal, /box-shadow: none !important/);
  assert.match(minimal, /border-radius: 50%/);
  assert.match(minimal, /radial-gradient\(circle at 30% 22%/);
});

test("Wishlist and Chat normal and expanded states remain inset and visibly different in size", async () => {
  const css = await read("css/marketplace-window-refinement.css");
  assert.match(css, /width: min\(760px, calc\(100vw - 64px\)\)/);
  assert.match(css, /width: min\(930px, calc\(100vw - 64px\)\)/);
  assert.match(css, /max-width: min\(1280px, calc\(100vw - 88px\)\)/);
  assert.match(css, /height: min\(840px, calc\(100dvh - 84px\)\)/);
  assert.match(css, /@media \(max-width: 640px\)/);
  assert.match(css, /width: calc\(100vw - 16px\) !important/);
});

test("feed, Explore, public profile and account dashboard share a readable type scale", async () => {
  const css = await read("css/visual-consistency.css");
  assert.match(css, /--gicomm-size-body: 14px/);
  assert.match(css, /--gicomm-size-caption: 11px/);
  assert.match(css, /body\.storefront \.market-product-info h3/);
  assert.match(css, /body\.explore-page \.explore-card-description/);
  assert.match(css, /body\.public-profile-page \.public-profile-copy h1/);
  assert.match(css, /body\.account-dashboard \.dash-title h1/);
  assert.match(css, /body\.account-dashboard \.seller-listing-template input/);
});
