import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../admin.html", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/admin.js", import.meta.url), "utf8");
const css = await readFile(new URL("../css/admin-campaign-banners.css", import.meta.url), "utf8");
const api = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");

test("Admin has a dedicated Banner & Kampanye panel with editable image controls", () => {
  assert.match(html, /data-panel="banners"/);
  assert.match(html, /id="panel-banners"/);
  for (const id of ["campaignBannerForm","campaignBannerType","campaignBannerImage","campaignBannerAlt","campaignBannerTarget","campaignBannerOrder","campaignBannerActive","campaignBannerPreview","campaignBannerRows"]) {
    assert.match(html, new RegExp('id="'+id+'"'));
  }
});

test("Admin banner UI supports create, edit, replace, activate/deactivate, order and delete", () => {
  for (const token of ["loadCampaignBanners","openCampaignBannerForm","platform.campaignBanners.upload","data-edit-campaign-banner","data-delete-campaign-banner","campaignBannerActive","campaignBannerOrder"]) {
    assert.ok(script.includes(token), "Missing banner management action: "+token);
  }
  assert.match(script, /campaignBannerTemplate\("general"\)/);
  assert.match(script, /type==="commercial"\?/);
  assert.match(css, /admin-campaign-banner-card/);
});

test("Banner upload uses a same-origin binary API call, not a client-side fake URL", () => {
  assert.match(api, /\/admin\/campaign-banners\//);
  assert.match(api, /body:\s*file/);
  assert.match(api, /credentials:\s*"same-origin"/);
});

test("Admin review panel exposes revision details and authenticated community review moderation", () => {
  assert.match(html, /id="panel-reviews"/);
  assert.match(html, /id="productReviewRows"/);
  assert.match(html, /id="refreshProductReviews"/);
  assert.match(script, /proposed_details/);
  assert.match(script, /loadCommunityReviews/);
  assert.match(script, /data-community-review/);
});
