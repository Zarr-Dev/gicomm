import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const pages = [
  "index.html", "login.html", "signup.html", "dashboard.html", "admin.html",
  "product.html", "payment-result.html", "policies.html", "wishlist.html",
  "messages.html", "search.html", "explore.html", "profile.html"
];

test("all primary Gicomm surfaces load the current responsive layer and shared navigation", () => {
  for (const page of pages) {
    const html = read(page);
    assert.ok(html.includes('name="viewport"') && html.includes("viewport-fit=cover"), page + " must opt into safe areas");
    assert.ok(html.includes("css/responsive-platform.css?v=6"), page + " must load the current responsive layer");
    assert.ok(html.includes("js/components/responsive-navigation.js?v=8"), page + " must load the current navigation");
  }
});

test("bottom navigation has exactly five destinations in the requested order", () => {
  const source = read("js/components/responsive-navigation.js");
  const start = source.indexOf("const destinations = [");
  const end = source.indexOf("];", start);
  assert.ok(start >= 0 && end > start, "The navigation destinations must be declared");
  const section = source.slice(start, end);
  const ids = ["home", "explore", "messages", "wishlist", "account"];
  const positions = ids.map((id) => section.indexOf('id: "' + id + '"'));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.doesNotMatch(section, /id: "search"/);
  assert.ok(source.includes('id: "account", label: "Account", href: "dashboard.html"'));
});

test("mobile navigation keeps five equal columns and respects safe areas", () => {
  const css = read("css/responsive-platform.css");
  assert.ok(css.includes("repeat(5, minmax(0, 1fr))"));
  assert.ok(css.includes("env(safe-area-inset-bottom)"));
  assert.ok(css.includes("position: fixed"));
  assert.ok(css.includes(".market-footer,"));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));
});

test("Search remains available from Explore but is not a bottom-navigation destination", () => {
  const source = read("js/components/responsive-navigation.js");
  assert.doesNotMatch(source, /id: "search", label: "Search"/);
  assert.ok(read("search.html").includes('id="searchPageForm"'));
  assert.ok(read("explore.html").includes('href="search.html"'));
});

test("Account checks the current session before choosing Dashboard or sign-in", () => {
  const source = read("js/components/responsive-navigation.js");
  assert.ok(source.includes("function getAccountSession()"));
  assert.ok(source.includes('import("../core/platform.js")'));
  assert.ok(source.includes("void getAccountSession();"));
  assert.ok(source.includes("/login.html?next=%2Fdashboard.html"));
  assert.ok(source.includes('id="gicommDrawerAccount"'));
  assert.ok(source.includes('if (path.endsWith("/profile.html")) return "account";'));
});

test("the navigation drawer can open, close by Escape and backdrop, and keeps account destinations", () => {
  const source = read("js/components/responsive-navigation.js");
  const index = read("index.html");
  assert.ok(index.includes('id="mobileDrawerToggle"'));
  for (const marker of ["gicommNavigationDrawer", "gicommDrawerBackdrop", "function openDrawer()", "function closeDrawer(", 'event.key === "Escape"', "wishlist.html", "messages.html", "dashboard.html", "policies.html"]) {
    assert.ok(source.includes(marker), "Missing navigation behavior: " + marker);
  }
});
