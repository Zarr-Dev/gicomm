import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("shared UI consistency layer loads last on all requested frontend surfaces", async () => {
  const pages = ["index.html", "wishlist.html", "messages.html", "login.html", "signup.html", "dashboard.html", "search.html", "explore.html", "profile.html"];
  for (const page of pages) {
    const html = await read(page);
    const stylesheetVersion = ["index.html", "explore.html", "profile.html"].includes(page) ? "v=6" : ["login.html", "signup.html", "search.html"].includes(page) ? "v=4" : "v=3";
    const sharedIndex = html.lastIndexOf('href="css/ui-consistency.css?' + stylesheetVersion + '"');
    assert.ok(sharedIndex >= 0, page + " must load the shared UI consistency stylesheet");
    assert.ok(sharedIndex < html.indexOf("</head>"), page + " must load it in the document head");
  }
});

test("marketplace feed uses readable product typography and responsive grid breakpoints", async () => {
  const css = await read("css/ui-consistency.css");
  assert.ok(css.includes("body.storefront .market-product-info h3"));
  assert.ok(css.includes("font-size: 14px;"));
  assert.ok(css.includes("body.storefront .market-product-info p"));
  assert.ok(css.includes("font-size: 12px;"));
  assert.ok(css.includes("@media (max-width: 980px)"));
  assert.ok(css.includes("@media (max-width: 760px)"));
  assert.ok(css.includes("grid-template-columns: repeat(2, minmax(0, 1fr))"));
});

test("Wishlist and Chat use a consistent readable scale without changing the chat engine", async () => {
  const [css, page, component] = await Promise.all([
    read("css/ui-consistency.css"),
    read("messages.html"),
    read("js/components/marketplace-dialogs.js"),
  ]);
  assert.ok(css.includes(".wishlist-page .wishlist-card h2"));
  assert.ok(css.includes(".wishlist-page .wishlist-card-description"));
  assert.ok(css.includes(".message-contact-name"));
  assert.ok(css.includes(".message-bubble p"));
  assert.ok(css.includes(".message-composer textarea"));
  assert.ok(css.includes(".messages-page .message-composer-wrap"));
  assert.ok(page.includes("js/pages/messages.js"));
  assert.ok(component.includes("function saveCurrentDraft()"));
  assert.ok(component.includes("function returnToConversationList()"));
});

test("Login and Signup tabs, labels, inputs and step controls are more legible", async () => {
  const [css, login, signup] = await Promise.all([
    read("css/ui-consistency.css"),
    read("login.html"),
    read("signup.html"),
  ]);
  assert.ok(css.includes(".auth-mode-switch button"));
  assert.ok(css.includes("min-height: 42px"));
  assert.ok(css.includes("body.auth .auth-field"));
  assert.ok(css.includes("body.auth .auth-input-control input"));
  assert.ok(css.includes("body.auth-signup-workspace .signup-step-panel .auth-field-hint"));
  assert.ok(login.includes("id=\"loginForm\""));
  assert.ok(signup.includes("id=\"signupForm\""));
});

test("Dashboard panels, seller forms and mobile tab navigation receive the shared hierarchy", async () => {
  const [css, html, dashboard] = await Promise.all([
    read("css/ui-consistency.css"),
    read("dashboard.html"),
    read("js/pages/dashboard.js"),
  ]);
  assert.ok(css.includes(".account-dashboard .dash-tab-list [role=\"tab\"]"));
  assert.ok(css.includes(".account-dashboard .stats strong"));
  assert.ok(css.includes(".account-dashboard .seller-application-form > label > input"));
  assert.ok(css.includes("@media (max-width: 760px)"));
  assert.ok(html.includes("css/ui-consistency.css?v=3"));
  assert.ok(dashboard.includes("buyer-hub"));
});

test("shared UI stylesheet has balanced rule blocks and no empty media fallbacks", async () => {
  const css = await read("css/ui-consistency.css");
  assert.equal((css.match(/{/g) || []).length, (css.match(/}/g) || []).length);
  assert.ok(css.includes("@media (max-width: 380px)"));
  assert.ok(css.includes("@media (prefers-reduced-motion"));
});


test("Feed category quick links contain twelve canonical categories and no duplicate All button", async () => {
  const [script, css, categoryCss] = await Promise.all([
    read("js/pages/marketplace.js"),
    read("css/ui-consistency.css"),
    read("css/home-category-discovery.css"),
  ]);
  assert.ok(script.includes('class="market-category-quick-grid"'));
  assert.ok(script.includes("const orderedCategories = [...state.categories]"));
  assert.ok(script.includes("category.is_active !== false"));
  assert.ok(script.includes("const categoryButtons = orderedCategories.map"));
  assert.ok(script.includes("canonicalCategorySlug(category.slug || category.name)"));
  assert.ok(!script.includes("allButton"));
  assert.ok(script.includes("shortLabels"));
  assert.ok(!script.includes("market-category-group-grid"));
  assert.ok(css.includes(".market-category-quick-grid"));
  assert.ok(css.includes("grid-template-columns: repeat(auto-fit"));
  assert.ok(css.includes("overflow: visible"));
  assert.ok(categoryCss.includes("radial-gradient(circle at 30% 22%"));
  assert.ok(categoryCss.includes("border-radius: 50%"));
  assert.ok(categoryCss.includes("color: #fff !important"));
});

test("Shared typography keeps readable minimums across all primary responsive pages", async () => {
  const css = await read("css/ui-consistency.css");
  assert.ok(css.includes("--gicomm-ui-body: 15px"));
  assert.ok(css.includes("--gicomm-ui-meta: 12px"));
  assert.ok(css.includes("body.wishlist-page small"));
  assert.ok(css.includes("body.messages-page small"));
  assert.ok(css.includes("body.auth small"));
  assert.ok(css.includes("body.account-dashboard small"));
});


test("Feed quick links use the full category section width, not the legacy two-column wrapper", async () => {
  const css = await read("css/ui-consistency.css");
  assert.ok(css.includes("body.storefront #categoryList {\n  display: block !important;"));
  assert.ok(css.includes("grid-template-columns: none !important;"));
  assert.ok(css.includes("grid-template-columns: repeat(auto-fit"));
  assert.ok(css.includes("min-height: 92px;"));
  assert.ok(css.includes("width: 100%;"));
});


test("storefront catalogue stays six columns on desktop and two on mobile with minimal card content", async () => {
  const [html, css, script] = await Promise.all([
    read("index.html"),
    read("css/ui-consistency.css"),
    read("js/pages/marketplace.js"),
  ]);
  const renderer = script.slice(script.indexOf("function renderProducts"), script.indexOf("const coverLoadQueue"));
  assert.ok(html.includes('href="css/ui-consistency.css?v=6"'));
  assert.ok(css.includes("grid-template-columns: repeat(6, minmax(0, 1fr));"));
  assert.ok(css.includes("@media (max-width: 760px)"));
  assert.ok(css.includes("grid-template-columns: repeat(2, minmax(0, 1fr));"));
  assert.ok(renderer.includes("market-product-info"));
  assert.ok(renderer.includes("market-product-price"));
  assert.ok(renderer.includes("market-product-seller"));
  assert.ok(renderer.includes("market-product-rating"));
  assert.ok(!renderer.includes("market-product-tags"));
  assert.ok(!renderer.includes("description"));
  assert.ok(!renderer.includes("DEMO LISTING"));
});

test("category icons have unique shapes, distinct filled accents, and contrast-safe symbols", async () => {
  const [script, categoryCss] = await Promise.all([
    read("js/pages/marketplace.js"),
    read("css/home-category-discovery.css"),
  ]);
  const visuals = script.slice(script.indexOf("const CATEGORY_VISUALS"), script.indexOf("const DEFAULT_CAMPAIGN_BANNERS"));
  const colors = [...visuals.matchAll(/accent:"#([0-9a-f]{6})"/gi)].map((match) => match[1].toLowerCase());
  const icons = [...visuals.matchAll(new RegExp("icon:'(<svg.*?</svg>)'", "g"))].map((match) => match[1]);
  assert.equal(colors.length, 12);
  assert.equal(new Set(colors).size, colors.length);
  assert.equal(new Set(icons).size, icons.length);
  assert.ok(script.includes("--category-accent: ' + visual.accent"));
  assert.match(categoryCss, /radial-gradient\(circle at 30% 22%/);
  assert.match(categoryCss, /border-radius: 50%/);
  assert.match(categoryCss, /color: #fff !important/);
  assert.doesNotMatch(categoryCss, /border: 1\.5px solid color-mix/);
});


test("Search destination loads its own discovery styles and mobile recommendation feed", async () => {
  const [html, css, script] = await Promise.all([
    read("search.html"),
    read("css/mobile-search.css"),
    read("js/pages/search.js"),
  ]);
  assert.ok(html.includes('href="css/mobile-search.css?v=5"'));
  assert.ok(html.includes('src="js/pages/search.js?v=5"'));
  assert.ok(css.includes(".search-page-form"));
  assert.ok(css.includes(".search-story-rail"));
  assert.ok(script.includes("loadCatalog"));
  assert.ok(script.includes("IntersectionObserver"));
});
