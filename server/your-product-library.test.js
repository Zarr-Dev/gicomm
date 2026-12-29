import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [indexHtml, marketplace, categoryCss, commercePreview, dialogs, api, server, docxReader, epubReader, storageMigration] = await Promise.all([
  read("../index.html"),
  read("../js/pages/marketplace.js"),
  read("../css/home-category-discovery.css"),
  read("../js/components/commerce-preview.js"),
  read("../js/components/marketplace-dialogs.js"),
  read("../js/adapters/api.js"),
  read("./index.js"),
  read("../js/components/docx-reader.js"),
  read("../js/components/epub-reader.js"),
  read("../supabase/migrations/20261224113604_016_product_file_document_formats.sql"),
]);

test("category shortcuts are driven by active backend categories and use solid symbol badges", () => {
  assert.match(marketplace, /const orderedCategories = \[\.\.\.state\.categories\]/);
  assert.match(marketplace, /category\.is_active !== false/);
  assert.match(marketplace, /const categoryButtons = orderedCategories\.map/);
  assert.match(categoryCss, /radial-gradient\(circle at 30% 22%/);
  assert.match(categoryCss, /border-radius: 50%/);
  assert.match(categoryCss, /color: #fff !important/);
  assert.doesNotMatch(categoryCss, /border: 1\.5px solid color-mix/);
});

test("product overview can add and remove the current product from the account or guest wishlist", () => {
  assert.match(commercePreview, /data-commerce-action=\"wishlist\"/);
  assert.match(commercePreview, /options\.onWishlistToggle/);
  assert.match(commercePreview, /handleWishlistToggle\(action\)/);
  assert.match(marketplace, /onWishlistToggle: \(\) => toggleProductWishlist\(product\)/);
  assert.match(marketplace, /platform\.from\(\"saved_products\"\)/);
  assert.match(marketplace, /saveGuestProduct/);
});

test("Your Product remains in the shared workspace without a separate header shortcut", () => {
  assert.doesNotMatch(indexHtml, /headerProductLibraryToggle/);
  assert.match(indexHtml, /data-dialog-mode=\"library\"/);
  assert.match(dialogs, /mode === \"library\"/);
  assert.match(dialogs, /platform\.commerce\.getLibrary\(\)/);
  assert.match(dialogs, /data-library-file-open/);
  assert.match(api, /async getLibrary\(\)/);
  assert.match(api, /async openLibraryFile\(/);
});

test("library lists only paid orders owned by the signed-in buyer and never sends storage paths to the browser", () => {
  const listStart = server.indexOf('if(req.method==="GET"&&url.pathname==="/api/commerce/library")');
  const openStart = server.indexOf("const libraryFileOpenMatch=", listStart);
  assert.ok(listStart >= 0 && openStart > listStart);
  const listRoute = server.slice(listStart, openStart);
  assert.match(listRoute, /WHERE user_id=\? AND status='paid'/);
  assert.match(listRoute, /open_enabled:Boolean\(SUPABASE_SERVER_SECRET_KEY\)/);
  assert.doesNotMatch(listRoute, /object_path/);
  const openRoute = server.slice(openStart, server.indexOf("const commerceOrderMatch", openStart));
  assert.match(openRoute, /WHERE id=\? AND user_id=\? AND status='paid'/);
  assert.match(openRoute, /validatePurchasedObjectPath\(file,product\)/);
  assert.match(openRoute, /expires_in:600/);
  assert.match(server, /SUPABASE_SECRET_KEY \|\| process\.env\.SUPABASE_SERVICE_ROLE_KEY/);
  assert.doesNotMatch(api, /SUPABASE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY/);
});

test("private file opening uses short-lived signed URLs and keeps the bucket private", () => {
  assert.match(server, /storage\/v1\/object\/sign\/product-files/);
  assert.match(server, /expiresIn:600/);
  assert.match(storageMigration, /WHERE id = 'product-files'/);
  assert.doesNotMatch(storageMigration, /SET public\s*=\s*true/i);
  assert.match(storageMigration, /application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/);
});

test("PDF, audio, video, image, Word, EPUB and text readers are first-party browser rendering paths", () => {
  assert.match(dialogs, /library-native-frame/);
  assert.match(dialogs, /<audio controls/);
  assert.match(dialogs, /<video class=\"library-native-video\"/);
  assert.match(dialogs, /renderDocxDocument\(/);
  assert.match(docxReader, /new DecompressionStream\(\"deflate-raw\"\)/);
  assert.match(docxReader, /escapeHTML\(text\)/);
  assert.match(dialogs, /renderEpubDocument\(/);
  assert.match(dialogs, /renderTextDocument\(/);
  assert.match(epubReader, /export async function renderEpubDocument/);
  assert.match(epubReader, /export async function renderTextDocument/);
  assert.match(epubReader, /sanitizeXHTMLNode/);
});


test("Wishlist and the standalone Wishlist page exclude local demo IDs from Supabase UUID filters", async () => {
  const [wishlistHelper, dialog, standalone] = await Promise.all([
    read("../js/components/wishlist.js"),
    read("../js/components/marketplace-dialogs.js"),
    read("../js/pages/wishlist.js"),
  ]);
  assert.match(wishlistHelper, /export function isPersistentProductId/);
  assert.match(dialog, /wishlist\.ids\.filter\(isPersistentProductId\)/);
  assert.match(dialog, /\.in\("id", persistentIds\)/);
  assert.match(standalone, /state\.savedIds\.filter\(isPersistentProductId\)/);
  assert.match(standalone, /\.in\("id", persistentIds\)/);
  assert.match(standalone, /assetIds = persistentIds\.slice/);
});
