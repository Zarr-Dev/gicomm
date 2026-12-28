import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Explore is a dedicated creator discovery feed with swipeable creator stories", async () => {
  const html = await read("explore.html");
  const script = await read("js/pages/explore.js");
  const css = await read("css/explore.css");
  for (const id of ["exploreStoryRail", "exploreFeedTabs", "exploreFeed", "exploreFeedSentinel", "exploreCommentsDialog", "exploreCommentForm"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing Explore feature mount: " + id);
  }
  assert.ok(html.includes("responsive-navigation.js?v=8"));
  assert.ok(html.includes("js/pages/explore.js?v=4"));
  assert.ok(html.includes("css/explore.css?v=4"));
  assert.ok(script.includes("data-explore-story"));
  assert.ok(script.includes("function productCard(product)"));
  assert.ok(css.includes(".explore-card-backdrop"));
  assert.ok(css.includes("filter:blur(24px)"));
  assert.ok(css.includes("@media (max-width:680px)"));
  assert.ok(css.includes("filter:blur(18px)"));
  assert.ok(css.includes("grid-template-columns:repeat(2,minmax(0,1fr))"));
});

test("Explore cards expose creator, price, rating, comments, likes, sharing and wishlist", async () => {
  const script = await read("js/pages/explore.js");
  for (const marker of ["explore-card-creator", "explore-card-price", "explore-card-rating", "explore-card-actions", 'data-explore-action="like"', 'data-explore-action="comment"', 'data-explore-action="share"', 'data-explore-action="wishlist"']) {
    assert.ok(script.includes(marker), "Missing Explore card capability: " + marker);
  }
  assert.ok(script.includes("function openProduct(productId)"));
  assert.ok(script.includes("product.html?id="));
  assert.ok(script.includes("data-open-product"));
});

test("Explore social writes require a signed-in account and demo interactions are not counted", async () => {
  const script = await read("js/pages/explore.js");
  assert.ok(script.includes("if(product.is_demo)"));
  assert.ok(script.includes("if(!state.user||state.isDemoUser)"));
  for (const table of ["product_likes", "product_comments", "profile_follows"]) assert.ok(script.includes('platform.from("' + table + '")'));
  assert.ok(script.includes("pending"));
});

test("Home owns compact category shortcuts while Search stays free of category rails", async () => {
  const home = await read("index.html");
  const categoryCss = await read("css/home-category-discovery.css");
  const search = await read("search.html");
  const searchScript = await read("js/pages/search.js");
  assert.ok(home.includes('id="categoryList"'));
  assert.ok(home.includes("home-category-discovery.css?v=4"));
  assert.ok(categoryCss.includes("display: flex"));
  assert.ok(categoryCss.includes("overflow-x: auto"));
  assert.ok(categoryCss.includes("border-radius: 50%"));
  assert.ok(categoryCss.includes("width: 42px;"));
  assert.doesNotMatch(search, /searchStoryRail|search-story-section|clearSearchCategory/);
  assert.doesNotMatch(searchScript, /buildStoryRail|activateCategory/);
});

test("Explore route is part of the five-destination app navigation", async () => {
  const route = JSON.parse(await read("vercel.json"));
  const nav = await read("js/components/responsive-navigation.js");
  assert.ok(route.routes.some(item => item.src === "/explore" && item.dest === "/explore.html"));
  assert.ok(nav.includes('id: "explore", label: "Explore", href: "explore.html"'));
  assert.ok(nav.includes("id: \"messages\""));
  for (const destination of [
    'id: "home", label: "Home", href: "index.html#home"',
    'id: "explore", label: "Explore", href: "explore.html"',
    'id: "messages", label: "Chat", href: "messages.html"',
    'id: "wishlist", label: "Wishlist", href: "wishlist.html"',
    'id: "account", label: "Account", href: "dashboard.html"',
  ]) assert.ok(nav.includes(destination), "Missing five-destination navigation item: " + destination);
});
