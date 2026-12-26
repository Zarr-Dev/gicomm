import test from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_CATEGORIES,
  canonicalCategorySlug,
  completeCategoryTaxonomy,
  isServiceCategory,
} from "../js/core/category-taxonomy.js";

test("canonical taxonomy collapses repeated live categories and keeps one card per category", () => {
  const live = [
    { id: "audio-alias", slug: "audio", name: "Audio", description: "Audio alias" },
    { id: "audio-primary", slug: "music-audio", name: "Audio", description: "Canonical audio" },
    { id: "video-alias", slug: "video-motion", name: "Video & Motion" },
    { id: "video-primary", slug: "films-media", name: "Video & Motion" },
    { id: "consulting-alias", slug: "consulting", name: "Consulting & Coaching" },
    { id: "consulting-primary", slug: "consulting-coaching", name: "Consulting & Coaching" },
    { id: "apps-alias", slug: "apps-software", name: "Apps & Software" },
  ];
  const result = completeCategoryTaxonomy(live);
  const names = result.categories.map((category) => category.name);

  assert.equal(names.filter((name) => name === "Audio").length, 1);
  assert.equal(names.filter((name) => name === "Video & Motion").length, 1);
  assert.equal(names.filter((name) => name === "Consulting & Coaching").length, 1);
  assert.equal(names.filter((name) => name === "Apps & Software").length, 1);
  assert.equal(result.idAliases.get("audio-alias"), "audio-primary");
  assert.equal(result.idAliases.get("video-alias"), "video-primary");
  assert.equal(result.idAliases.get("consulting-alias"), "consulting-primary");
  assert.equal(result.idAliases.get("apps-alias"), "apps-alias");
});

test("service aliases are placed in Digital services instead of Digital products", () => {
  for (const slug of ["consulting", "consulting-coaching", "coaching", "web-app-development"]) {
    assert.equal(isServiceCategory({ slug }), true, slug);
  }
  for (const slug of ["music-audio", "audio", "films-media", "video-motion"]) {
    assert.equal(isServiceCategory({ slug }), false, slug);
  }
});

test("fallback categories are added only when no live canonical category exists", () => {
  const result = completeCategoryTaxonomy([
    { id: "live-audio", slug: "audio", name: "Audio" },
    { id: "live-consulting", slug: "consulting", name: "Consulting & Coaching" },
  ]);
  assert.equal(result.categories.filter((item) => item.name === "Audio").length, 1);
  assert.equal(result.categories.filter((item) => item.name === "Consulting & Coaching").length, 1);
  assert.ok(result.categories.some((item) => item.slug === "applications"));
  assert.equal(FALLBACK_CATEGORIES.length, 12);
  assert.equal(canonicalCategorySlug("video-motion"), "films-media");
});
