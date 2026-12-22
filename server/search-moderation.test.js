import test from "node:test";
import assert from "node:assert/strict";
import { isSensitiveSearchQuery, normalizeMarketplaceSearchQuery } from "../js/core/search-moderation.js";

test("restricted search topics are rejected before a marketplace query is processed", () => {
  for (const query of [
    "explicit adult content",
    "self-harm support material",
    "digital weapon assets",
    "controlled substances",
    "online gambling",
  ]) {
    assert.equal(isSensitiveSearchQuery(query), true, query);
  }
});

test("normalization catches common punctuation and character substitutions", () => {
  assert.equal(isSensitiveSearchQuery("p.o.r.n"), true);
  assert.equal(isSensitiveSearchQuery("w3ap0n"), true);
  assert.equal(isSensitiveSearchQuery("self-harm"), true);
});

test("normal marketplace topics are not overblocked", () => {
  for (const query of [
    "sad music",
    "Minecraft assets",
    "website templates",
    "class notes",
    "design system",
    "AI tools",
  ]) {
    assert.equal(isSensitiveSearchQuery(query), false, query);
  }
});

test("marketplace search normalization preserves a clean, case-insensitive query", () => {
  assert.equal(normalizeMarketplaceSearchQuery("  MÍNECRAFT   Assets  "), "minecraft assets");
});
