import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
const css = await readFile(new URL("../css/style.css", import.meta.url), "utf8");
const storefrontCss = await readFile(new URL("../css/storefront-refinement.css", import.meta.url), "utf8");
const experienceCss = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
const uiConsistencyCss = await readFile(new URL("../css/ui-consistency.css", import.meta.url), "utf8");
const loginHtml = await readFile(new URL("../login.html", import.meta.url), "utf8");
const authCss = await readFile(new URL("../css/auth-refinement.css", import.meta.url), "utf8");
const dashboardHtml = await readFile(new URL("../dashboard.html", import.meta.url), "utf8");
const dashboardScript = await readFile(new URL("../js/pages/dashboard.js", import.meta.url), "utf8");
const adminHtml = await readFile(new URL("../admin.html", import.meta.url), "utf8");
const adminScript = await readFile(new URL("../js/pages/admin.js", import.meta.url), "utf8");
const dashboardMarketplaceCss = await readFile(new URL("../css/dashboard-marketplace.css", import.meta.url), "utf8");
const wishlistHtml = await readFile(new URL("../wishlist.html", import.meta.url), "utf8");
const wishlistScript = await readFile(new URL("../js/pages/wishlist.js", import.meta.url), "utf8");
const wishlistCss = await readFile(new URL("../css/wishlist.css", import.meta.url), "utf8");
const responsiveWorkspaceCss = await readFile(new URL("../css/workspace-responsive.css", import.meta.url), "utf8");
const homeCategoryCss = await readFile(new URL("../css/home-category-discovery.css", import.meta.url), "utf8");
const exploreHtml = await readFile(new URL("../explore.html", import.meta.url), "utf8");
const exploreScript = await readFile(new URL("../js/pages/explore.js", import.meta.url), "utf8");
const exploreCss = await readFile(new URL("../css/explore.css", import.meta.url), "utf8");
const publicProfileHtml = await readFile(new URL("../profile.html", import.meta.url), "utf8");
const publicProfileScript = await readFile(new URL("../js/pages/profile.js", import.meta.url), "utf8");
const publicProfileCss = await readFile(new URL("../css/profile.css", import.meta.url), "utf8");
const marketplaceDialogsScript = await readFile(new URL("../js/components/marketplace-dialogs.js", import.meta.url), "utf8");
const messagingAdapter = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");
const messagingBackend = await readFile(new URL("./index.js", import.meta.url), "utf8");
const messagingDatabase = await readFile(new URL("./db.js", import.meta.url), "utf8");
const productHtml = await readFile(new URL("../product.html", import.meta.url), "utf8");
const productScript = await readFile(new URL("../js/pages/product.js", import.meta.url), "utf8");
const productCss = await readFile(new URL("../css/product-catalog.css", import.meta.url), "utf8");
const demoProducts = await readFile(new URL("../js/components/demo-products.js", import.meta.url), "utf8");
const i18nScript = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");

test("storefront module script has a complete closing tag before the document closes", () => {
  assert.match(html, /<script type="module" src="js\/pages\/marketplace\.js\?v=\d+"><\/script>/);
  assert.equal((html.match(/<script\b/g) || []).length, (html.match(/<\/script>/g) || []).length);
  assert.ok(html.indexOf("</script>") < html.indexOf("</body>"));
});

test("storefront has unique element IDs", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML contains duplicate IDs");
});

test("all marketplace JavaScript element lookups resolve in the storefront HTML", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const lookups = [...script.matchAll(/\bel\("([^"]+)"\)/g)].map((match) => match[1]);
  const optionalLookups = new Set(["marketNavigation"]); // The primary tab navigation was intentionally removed.
  const missing = [...new Set(lookups.filter((id) => !ids.has(id) && !optionalLookups.has(id)))];
  assert.deepEqual(missing, [], "JavaScript references missing HTML IDs");
});

test("all in-page navigation links have a matching target", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const targets = [...html.matchAll(/\bhref="#([^"]+)"/g)].map((match) => match[1]);
  const missing = [...new Set(targets.filter((id) => !ids.has(id)))];
  assert.deepEqual(missing, [], "Navigation links have missing targets");
});


test("digital product detail page provides buyer-first overview, media, files, specifications, and reviews", () => {
  for (const id of ["productDetail","productMediaStage","productMediaThumbs","productTitle","productTagline","productSeller","productRatingSummary","productPrice","productBuyNow","productPanelOverview","productPanelGallery","productPanelFiles","productPanelSpecs","productPanelReviews","productReviewsList","productLightbox"]) {
    assert.match(productHtml,new RegExp('id="'+id+'"'));
  }
  for (const tab of ["overview","gallery","files","specs","reviews"]) {
    assert.match(productHtml,new RegExp('data-product-tab="'+tab+'"'));
    assert.match(productHtml,new RegExp('data-product-panel="'+tab+'"'));
  }
  for (const feature of ["loadRealProduct","loadDemoProductData","renderMediaStage","renderIncludedFiles","renderSpecs","renderReviews","showLightbox","toggleSaved"]) {
    assert.match(productScript,new RegExp("function "+feature+"|async function "+feature));
  }
  assert.match(productCss,/\.product-tab-list\s*\{/);
  assert.match(productCss,/\.product-gallery-grid\s*\{/);
  assert.match(productCss,/\.product-rating-bars\s*\{/);
  assert.match(productCss,/prefers-reduced-motion:\s*reduce/);
});

test("demo product catalogue has distinct artwork, media, complete listing metadata, and clearly marked sample reviews", () => {
  for (const id of ["demo-focusflow-ui-kit","demo-aurora-audio-pack","demo-pixel-quest-assets"]) {
    assert.ok(demoProducts.includes(id), "Missing demo listing: "+id);
  }
  for (const field of ["tagline:","media:","rating:","review_count:","reviews:","highlights:","included_files:","requirements:","compatibility:","license:","version:","update_policy:","support_policy:"]) {
    assert.ok(demoProducts.includes(field), "Missing demo listing field: "+field);
  }
  assert.match(demoProducts,/This is a demonstration review|Demo review only|sample content for the Gicomm demo/);
  assert.match(demoProducts,/focusflow-cover\.svg/);
  assert.match(demoProducts,/aurora-cover\.svg/);
  assert.match(demoProducts,/pixel-quest-cover\.svg/);
});

test("website language selector provides ten supported locales and complete product UI dictionaries", () => {
  const supported=i18nScript.slice(i18nScript.indexOf("export const SUPPORTED_LANGUAGES"),i18nScript.indexOf("const translations"));
  const localeCodes=[...supported.matchAll(/code:\s*"([a-z-]+)"/g)].map((match)=>match[1]);
  assert.deepEqual(localeCodes,["en","id","es","fr","de","pt","ja","zh","ar","hi"]);
  const messagesStart=i18nScript.indexOf("const productUiMessages = ")+ "const productUiMessages = ".length;
  const translationsStart=i18nScript.indexOf("const productUiTranslations = ",messagesStart);
  const mapsStart=i18nScript.indexOf("const productUiMaps = ",translationsStart);
  const messages=JSON.parse(i18nScript.slice(messagesStart,translationsStart).trim().replace(/;\s*$/,""));
  const translations=JSON.parse(i18nScript.slice(translationsStart+"const productUiTranslations = ".length,mapsStart).trim().replace(/;\s*$/,""));
  assert.equal(messages.length,164);
  for(const locale of ["id","es","fr","de","pt","ja","zh","ar","hi"]) {
    assert.equal(translations[locale].length,messages.length,"Incomplete product UI translations for "+locale);
  }
  assert.match(i18nScript,/productUiMaps\[language\]/);
});

test("Seller Studio provides a complete reusable digital listing template and secure media metadata flow", () => {
  for(const id of ["sellerTagline","sellerVersion","sellerLicense","sellerHighlights","sellerIncludedFiles","sellerRequirements","sellerCompatibility","sellerLanguages","sellerUpdatePolicy","sellerSupportPolicy","sellerCoverUrl","sellerGalleryUrls","sellerVideoUrl"]) {
    assert.ok(dashboardScript.includes("id='"+id+"'"),"Missing seller template field: "+id);
  }
  assert.match(dashboardScript,/async function saveSellerProductMetadata/);
  assert.match(dashboardScript,/async function loadSellerProductMetadata/);
  assert.match(dashboardScript,/parsed\.protocol!==\"https:\"/);
  assert.match(dashboardScript,/platform\.from\(\"product_details\"\)\.insert/);
  assert.match(dashboardScript,/platform\.from\(\"product_assets\"\)\.insert/);
});

test("marketplace retains the required discovery and creator sections", async () => {
  for (const id of ["home", "categories", "catalog", "creator", "faq"]) {
    assert.match(html, new RegExp(`id="${id}"`), `Missing section: ${id}`);
  }
  assert.doesNotMatch(html, /id="how-it-works"/);
  assert.doesNotMatch(html, /Find work your way/);
  assert.doesNotMatch(html, /market-value-strip|Digital first|Thoughtful curation/);
  assert.match(html, /data-feed-mode="products"/);
  assert.match(html, /data-feed-mode="services"/);
  assert.match(script, /const shortLabels = \{/);
  const taxonomy = await read("js/core/category-taxonomy.js");
  for (const category of ["applications","ebooks","design-assets","games","music-audio","films-media","design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]) {
    assert.ok(taxonomy.includes(`slug:"${category}"`), `Missing digital category: ${category}`);
  }
});

test("Buyer dashboard supports saved products and messaging alongside Seller onboarding", () => {
  assert.ok(dashboardHtml.includes('Welcome back<span id="accountWelcome">'));
  for(const id of ["dashboardStat0","dashboardStat1","dashboardStat2","dashboardStat3","dashboardStat4","profileCompletionPercent","profileCompletionBar","profileUsername"]) {
    assert.match(dashboardHtml,new RegExp(`id="${id}"`));
  }
  for(const tab of ["Overview","My Library","Saved","Messages","Orders","Settings"]) {
    assert.match(dashboardHtml,new RegExp(`data-tab="${tab}"`));
  }
  assert.match(dashboardHtml,/role="tablist" aria-label="Account sections"/);
  assert.match(dashboardHtml,/role="tabpanel" aria-labelledby="tabOverview"/);
  assert.match(dashboardHtml,/id="sellerAccessPlaceholder"/);
  assert.match(dashboardScript,/async function renderSellerApplication\(\)/);
  assert.match(dashboardScript,/data-open-tab='Selling'/);
  assert.match(dashboardScript,/applyForSellerApplication\(/);
  assert.match(dashboardScript,/getMySellerApplication\(\)/);
  assert.match(dashboardScript,/id='sellerApplicationForm'/);
  assert.match(dashboardScript,/sellerApplicationConsent/);
  assert.doesNotMatch(dashboardScript,/sellerNavButton.disabled=true/);
  assert.match(dashboardScript,/Open Seller Studio/);
  assert.ok(dashboardScript.includes("index.html?panel=messages"));
  assert.match(dashboardScript,/button\.scrollIntoView\(\{behavior,block:"nearest",inline:"nearest"\}\)/);
  assert.match(dashboardScript,/ArrowRight.*ArrowDown/);
  assert.match(dashboardScript,/aria-selected/);
  assert.match(dashboardScript,/favorite_categories:selected/);
  assert.match(dashboardScript,/renderAccountSettings/);
  assert.match(dashboardMarketplaceCss,/dashboard-tab-enter/);
  assert.match(dashboardMarketplaceCss,/prefers-reduced-motion:reduce/);
});

test("Wishlist uses a shared horizontal dialog and a dedicated portrait catalog page", () => {
  assert.match(html,/id="headerWishlistToggle"/);
  assert.match(html,/id="marketplaceDialog"/);
  assert.match(html,/data-dialog-mode="wishlist"/);
  assert.match(html,/data-dialog-mode="messages"/);
  assert.match(wishlistHtml,/class="storefront wishlist-page"/);
  assert.match(script,/marketplace-dialogs\.js\?v=8/);
  assert.match(wishlistHtml,/css\/workspace-responsive\.css\?v=3/);
  assert.match(wishlistHtml,/id="wishlistSearchInput"/);
  assert.match(wishlistHtml,/id="wishlistSortSelect"/);
  assert.match(wishlistScript,/querySupabasePublicCatalog\([\s\S]*?product_assets/);
  assert.match(wishlistScript,/data-clear-wishlist-filters/);
  assert.match(marketplaceDialogsScript,/data-wishlist-filter/);
  assert.match(marketplaceDialogsScript,/data-wishlist-remove/);
  assert.match(marketplaceDialogsScript,/clearGuestWishlist/);
  assert.match(marketplaceDialogsScript,/platform\.from\("saved_products"\)/);
  assert.match(marketplaceDialogsScript,/serviceSlugs/);
  assert.match(responsiveWorkspaceCss,/orientation: portrait/);
});

test("Admin provides application review and editable digital marketplace policy settings", () => {
  assert.equal((adminHtml.match(/pattern="\[A-Za-z0-9\._\\-\]\+"/g) || []).length,3);
  for(const id of ["panel-applications","sellerApplicationRows","panel-settings","marketplaceSettingsForm","termsText","privacyText","sellerPolicyText","sellerApplicationsEnabled"]) {
    assert.match(adminHtml,new RegExp(`id="${id}"`));
  }
  assert.match(adminScript,/review_seller_application/);
  assert.match(adminScript,/update_marketplace_settings/);
  assert.match(adminHtml,/Increment each version whenever its text changes/);
});

test("storefront CSS protects hero contrast and illustration positioning", () => {
  assert.match(css, /\.market-hero\s*\{[^}]*color:\s*#fff/s);
  assert.match(css, /\.market-hero-art\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.market-hero-art\s+\.hero-tile\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.market-hero h1\s*\{[^}]*color:\s*#fff/s);
});

test("storefront has responsive breakpoints and horizontal overflow protection", () => {
  assert.match(css, /body\.storefront\s*\{[^}]*overflow-x:\s*clip/s);
  assert.match(storefrontCss, /body\.storefront\s*\{[^}]*min-width:\s*0/s);
  assert.match(css, /@media\s*\(max-width:\s*1120px\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /@media\s*\(max-width:\s*520px\)/);
});

test("category cards, grid/list catalog and footer layouts have explicit styling", () => {
  assert.match(uiConsistencyCss, /\.market-category-quick-grid\s*\{[^}]*grid-template-columns/s);
  assert.match(uiConsistencyCss, /\.market-category-quick-grid \.market-category-card/);
  assert.match(uiConsistencyCss, /@media \(max-width: 760px\)[\s\S]*?market-category-quick-grid/);
  assert.match(css, /\.market-product-grid\[data-view="list"\]/);
  assert.match(css, /\.market-footer-main\s*\{[^}]*display:\s*grid/s);
  assert.match(html, /class="market-footer-bottom"/);
});


test("storefront header keeps a lightweight divider and card surfaces", () => {
  assert.match(storefrontCss, /\.market-header-marketplace\s*\{[^}]*border:\s*0 !important/s);
  assert.match(storefrontCss, /\.market-header-marketplace\s*\{[^}]*width:\s*100%/s);
  assert.match(storefrontCss, /\.market-header-marketplace\s*\{[^}]*backdrop-filter:\s*none/s);
  assert.match(storefrontCss, /\.market-header-marketplace\s*\{[^}]*border-bottom:\s*1px solid var\(--market-line, #e8e4f1\) !important/s);
  assert.match(storefrontCss, /position:\s*sticky/);
  assert.match(uiConsistencyCss, /body\.storefront \.market-header-marketplace[\s\S]*?backdrop-filter: blur\(7px\)/);
  assert.doesNotMatch(script, /initScrollHeader|window\.addEventListener\("scroll"/);
  assert.match(storefrontCss, /\.market-how-grid article\s*\{[^}]*border:\s*0/s);
  assert.match(storefrontCss, /\.market-how-grid article\s*\{[^}]*background:\s*var\(--market-card\)/s);
});

test("search expansion is focus-aware and resets after submit animation", () => {
  assert.match(script, /searchWrap\?\.addEventListener\("focusin"/);
  assert.match(script, /searchWrap\?\.addEventListener\("focusout"/);
  assert.match(script, /searchForm\?\.addEventListener\("submit"/);
  assert.match(script, /setSearchSuggestionsOpen\(false\)/);
  assert.match(script, /wrap\.classList\.toggle\("is-open", visible\)/);
});

test("search expansion respects reduced-motion preferences", () => {
  assert.match(storefrontCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.market-search\.is-expanded\s*\{[^}]*transform:\s*none/s);
  assert.match(storefrontCss, /\.market-search\.is-submitting\s*\{[^}]*animation:\s*none/s);
});


test("creator CTA has no Gicomm mark or decorative logo tile", () => {
  assert.doesNotMatch(html, /class="creator-mark"/);
  assert.match(html, /class="creator-action"[\s\S]*?Create an account/);
  assert.match(html, /All new accounts start as Buyers/);
  assert.doesNotMatch(dashboardScript, /create a Seller account with a different email address/);
  assert.doesNotMatch(dashboardScript, /data-create-seller-account/);
  assert.doesNotMatch(dashboardHtml, /index\.html#discover|NEXT PHASE|>Export</);
});

test("instruction cards have no border, outline, or shadow", () => {
  assert.match(storefrontCss, /\.market-how-grid article\s*\{[^}]*border:\s*0 !important/s);
  assert.match(storefrontCss, /\.market-how-grid article\s*\{[^}]*outline:\s*0 !important/s);
  assert.match(storefrontCss, /\.market-how-grid article\s*\{[^}]*box-shadow:\s*none !important/s);
});

test("storefront text scale is increased without changing header typography", () => {
  assert.match(storefrontCss, /\.market-how-grid p\s*\{[^}]*font-size:\s*12px/s);
  assert.match(storefrontCss, /\.market-product-info p\s*\{[^}]*font-size:\s*12px/s);
  assert.match(storefrontCss, /\.market-hero p\s*\{[^}]*font-size:\s*14px/s);
  assert.match(storefrontCss, /\.market-search\.is-expanded\s*\{[^}]*max-width:\s*850px/s);
});

test("login/signup page scrolls naturally on short and narrow screens", () => {
  assert.match(loginHtml, /css\/auth-refinement\.css/);
  assert.match(authCss, /body\.auth\s*\{[^}]*height:\s*auto/s);
  assert.match(authCss, /body\.auth\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(authCss, /\.auth-page\s*\{[^}]*max-height:\s*none/s);
  assert.match(authCss, /@media\s*\(max-width:\s*900px\)/);
  assert.match(authCss, /@media\s*\(max-height:\s*680px\)/);
  assert.match(loginHtml, /id="loginForm"/);
  assert.match(loginHtml, /id="confirmPasswordField"/);
});


test("the permanent generic hero is replaced by the campaign carousel", () => {
  assert.match(html, /id="home" class="market-campaigns"/);
  assert.doesNotMatch(html, /class="market-hero"/);
  assert.doesNotMatch(html, /Semua karya digital\.<br>/);
  assert.match(html, /id="campaignViewport"/);
  assert.match(html, /id="campaignTrack"/);
});

test("campaign banners load from backend data and render image-only slides", () => {
  assert.match(script, /platform\.from\("campaign_banners"\)/);
  assert.match(script, /\.eq\("is_active",true\)/);
  assert.match(script, /function loadCampaignBanners/);
  assert.match(script, /class="market-campaign-image"/);
  assert.doesNotMatch(script, /market-campaign-copy|campaign-art-window|campaign-art-chip/);
  assert.match(script, /general-template/);
  assert.match(script, /commercial-template/);
});

test("campaign carousel renders controls only for more than one slide", () => {
  assert.match(script, /controls\.hidden=campaignBanners\.length<=1/);
  assert.match(script, /controls\.hidden=slides\.length<=1/);
  assert.match(script, /market-campaign-dot/);
  assert.match(script, /campaignCounter/);
});

test("campaign carousel supports touch scrolling, desktop drag, arrows and keyboard", () => {
  assert.match(storefrontCss, /scroll-snap-type:\s*x mandatory/);
  assert.match(storefrontCss, /overflow-x:\s*auto/);
  assert.match(script, /addEventListener\("pointerdown"/);
  assert.match(script, /addEventListener\("pointermove"/);
  assert.match(script, /addEventListener\("keydown"/);
  assert.match(script, /ArrowLeft/);
  assert.match(script, /ArrowRight/);
});

test("campaign carousel controls and motion remain accessible", () => {
  assert.match(html, /aria-roledescription="carousel"/);
  assert.match(script, /aria-pressed/);
  assert.match(storefrontCss, /:focus-visible/);
  assert.match(storefrontCss, /prefers-reduced-motion:\s*reduce/);
});

test("main storefront header has no primary tab navigation and exposes marketplace tools", () => {
  assert.doesNotMatch(html, /<nav class="market-nav"/);
  for (const id of ["searchForm","headerWishlistToggle","headerMessagesToggle","mobileDrawerToggle"]) {
    assert.match(html, new RegExp('id="'+id+'"'));
  }
  assert.match(html, /id="headerWishlistToggle"/);
  assert.match(html, /class="market-header-icon market-header-route" id="headerWishlistToggle"/);
  assert.doesNotMatch(html, /market-store-link|<small>Marketplace/);
  assert.match(marketplaceDialogsScript, /headerMessagesToggle/);
  assert.doesNotMatch(html, /headerProductLibraryToggle|market-header-library-label/);
  assert.doesNotMatch(script, /headerNotificationsToggle/);
  assert.match(html, /id="signInLink"/);
  assert.match(html, /id="accountWrap"/);
});

test("all storefront regions share a wide liquid content frame", () => {
  for (const selector of [".market-header-marketplace", ".market-campaigns", ".market-category-section", ".market-catalog", ".market-how-section", ".market-creator", ".market-faq", ".market-footer-main", ".market-footer-bottom"]) {
    assert.ok(storefrontCss.includes(selector), "Missing compact layout selector: "+selector);
  }
  assert.match(storefrontCss, /width:\s*min\(1480px,\s*calc\(100%\s*- 48px\)\)/);
  assert.match(storefrontCss, /--gicomm-content-width:\s*1480px/);
  assert.match(storefrontCss, /width:\s*min\(var\(--gicomm-content-width\),\s*calc\(100% - var\(--gicomm-content-gutter\)\)\)/);
  assert.match(storefrontCss, /grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
});

test("marketplace header uses a single wide row and collapses cleanly on narrow screens", () => {
  assert.match(storefrontCss, /@media \(max-width: 1180px\)[\s\S]*?\.market-header-marketplace\s*\{[^}]*display:\s*grid/s);
  assert.match(storefrontCss, /\.market-header-marketplace \.market-search\s*\{[^}]*grid-column:\s*1 \/ -1/s);
  assert.match(storefrontCss, /@media \(max-width: 520px\)[\s\S]*?\.market-header-tools \.market-header-action,[\s\S]*?display:none !important/s);
  assert.match(storefrontCss, /market-header-marketplace \.market-search input \{ font-size:16px; \}/);
  assert.match(storefrontCss, /@media \(min-width: 1181px\)[\s\S]*?\.market-header-marketplace\s*\{[^}]*max-width:1480px/s);
  assert.match(storefrontCss, /@media \(min-width: 761px\)\s*\{\s*\.market-mobile-nav \{ display:none; \}/);
  assert.match(storefrontCss, /radial-gradient/);
});



test("marketplace feed has compact category chips and working product/service tabs", () => {
  assert.match(html, /id="categoryList"/);
  assert.match(html, /id="feedTabs"[\s\S]*?data-feed-mode="all"[\s\S]*?data-feed-mode="products"[\s\S]*?data-feed-mode="services"/);
  assert.match(script, /state\.feedMode==="products"/);
  assert.match(script, /state\.feedMode==="services"/);
  assert.match(script, /el\("feedTabs"\)\.addEventListener\("click"/);
  assert.match(experienceCss, /#categoryList\s*\{[^}]*overflow:\s*visible !important/s);
  assert.match(experienceCss, /\.market-feed-tabs\s*\{[^}]*overflow-x:\s*auto/s);
});

test("marketplace feed uses a responsive six-column catalog and progressive rendering", () => {
  assert.match(experienceCss, /grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(experienceCss, /@media \(max-width: 1020px\)[\s\S]*?grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(experienceCss, /@media \(max-width: 560px\)[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /id="loadMoreProducts"/);
  assert.match(script, /let PRODUCT_PAGE_SIZE = 24/);
  assert.match(script, /items\.slice\(0,state\.visibleLimit\)/);
  assert.match(script, /state\.visibleLimit\+=PRODUCT_PAGE_SIZE/);
});

test("product cover URLs are signed only for visible feed cards", () => {
  assert.match(script, /function hydrateVisibleCovers\(products\)/);
  assert.match(script, /new IntersectionObserver/);
  assert.match(script, /rootMargin: "280px 0px"/);
  assert.match(script, /return document\.body\.classList\.contains\("low-performance-device"\) \? 2 : 3/);
  assert.match(script, /loading="lazy" decoding="async"/);
  assert.match(script, /fetchpriority="low"/);
  assert.match(script, /image\.fetchPriority\s*=\s*"low"/);
  assert.ok(!script.includes("Promise.all((assetResult.data||[]).map(async(asset)=>"));
});

test("feed product cards use low-cost surfaces and consistent image ratios", () => {
  assert.match(experienceCss, /\.market-product-card\s*\{[^}]*backdrop-filter:\s*none !important/s);
  assert.match(experienceCss, /\.market-product-cover\s*\{[^}]*aspect-ratio:\s*1 \/ 1/s);
  assert.match(experienceCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?market-product-cover img[\s\S]*?transition:\s*none/s);
});

test("grid and list product views both remain functional and low-cost on mobile", () => {
  assert.match(experienceCss, /\.market-product-grid\[data-view="list"\]\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(experienceCss, /\.market-product-grid\[data-view="list"\] \.market-product-card\s*\{[^}]*display:\s*grid/s);
  assert.match(experienceCss, /body\.storefront::before\s*\{[^}]*filter:\s*none/s);
  assert.match(experienceCss, /body\.storefront::after\s*\{[^}]*display:\s*none/s);
});


test("creator marketplace banner maintains readable contrast in light and dark themes", () => {
  assert.match(experienceCss, /body\.storefront \.market-creator h2\s*\{[^}]*color:\s*#251d3d !important/s);
  assert.match(experienceCss, /body\.storefront \.market-creator p\s*\{[^}]*color:\s*#625b78 !important/s);
  assert.match(experienceCss, /body\.dark\.storefront \.market-creator h2\s*\{[^}]*color:\s*#f5f1ff !important/s);
  assert.match(experienceCss, /body\.storefront\.motion-ready \.market-creator\[data-reveal\]/);
  assert.match(experienceCss, /market-creator \.creator-action > a\s*\{[^}]*color:\s*#fff !important/s);
});

test("category browser exposes exactly twelve canonical quick links and an All filter in the select", () => {
  assert.match(script, /const categoryButtons = orderedCategories\.map/);
  assert.match(script, /canonicalCategorySlug\(category\.slug \|\| category\.name\)/);
  assert.match(script, /const categoryOrder = new Map\(/);
  assert.doesNotMatch(script, /allVisual|allButton/);
  assert.match(script, /categoryFilter\.innerHTML = '<option value="all">All categories<\/option>'/);
  assert.match(uiConsistencyCss, /\.market-category-quick-grid/);
  assert.match(uiConsistencyCss, /#categoryList\s*\{[^}]*width:\s*100%/s);
});

test("category cards use twelve unique line icons and distinct accent colors", () => {
  const accents = [...script.matchAll(/accent:"#([0-9a-f]{6})",icon:'<svg/gi)].map((match) => match[1].toLowerCase());
  assert.equal(accents.length, 12, "All 12 product and service categories should define an accent color");
  assert.equal(new Set(accents).size, 12, "Each category should have a different accent color");
  assert.match(experienceCss, /market-category-icon svg\s*\{[^}]*stroke:\s*currentColor/s);
  assert.ok(script.includes("style=\"--category-accent: ' + visual.accent"));
});


test("marketplace footer remains in page flow and is pushed to the actual page bottom", () => {
  assert.match(experienceCss, /body\.storefront\s*\{[^}]*display:\s*flex !important/s);
  assert.match(experienceCss, /body\.storefront > main#mainContent\s*\{[^}]*flex:\s*1 0 auto !important/s);
  assert.match(experienceCss, /body\.storefront > footer\.market-footer\s*\{[^}]*position:\s*static !important/s);
  assert.match(experienceCss, /body\.storefront > footer\.market-footer\s*\{[^}]*margin:\s*auto 0 0 !important/s);
  assert.doesNotMatch(html, /<footer[^>]*style="[^"]*position:\s*(?:fixed|absolute)/);
});

test("messages dialog provides inbox contacts, chat, moderation and safe-link validation", () => {
  for (const id of ["headerMessagesToggle","marketplaceDialog","marketplaceDialogExpand"]) {
    assert.match(html,new RegExp('id="'+id+'"'));
  }
  for (const id of ["messageConversationSearch","messageComposer","messageFeed","messageFindContacts"]) {
    assert.match(marketplaceDialogsScript,new RegExp('id="' + id + '"'));
  }
  for (const feature of ["listConversations","listContacts","createConversation","listMessages","sendMessage","archiveConversation","blockConversation","reportMessage"]) {
    assert.match(marketplaceDialogsScript,new RegExp(feature));
  }
  assert.match(marketplaceDialogsScript,/demoContacts/);
  assert.match(marketplaceDialogsScript,/unsafeLinkText/);
  assert.match(marketplaceDialogsScript,/escapeHTML\(message\.body\)/);
  assert.match(marketplaceDialogsScript,/startInboxPolling/);
  assert.match(experienceCss,/\.message-workspace\s*\{/);
  assert.ok(experienceCss.includes("width: min(1240px, calc(100vw - 28px))"));
});

test("guest wishlist remains usable without an account API and demo inbox is clearly separated", () => {
  assert.match(marketplaceDialogsScript,/identityUnavailable/);
  assert.match(marketplaceDialogsScript,/Wishlist guest tersimpan di perangkat ini/);
  assert.match(marketplaceDialogsScript,/demoStorageKey/);
  assert.match(marketplaceDialogsScript,/DEMO CHAT/);
  assert.match(marketplaceDialogsScript,/data-select-demo/);
});

test("category shortcuts omit the aggregate all-work chip and use the twelve canonical categories", () => {
  const renderer = script.slice(script.indexOf("function renderCategories"), script.indexOf("function visibleProducts"));
  const visualBlock = script.slice(script.indexOf("const CATEGORY_VISUALS"), script.indexOf("const DEFAULT_CAMPAIGN_BANNERS"));
  const categories = [...visualBlock.matchAll(/^\s*(?:"([^"]+)"|([a-z-]+))\s*:\s*\{/gm)];
  assert.equal(categories.length, 12);
  assert.doesNotMatch(renderer,/All digital work|market-category-all|allButton|allVisual/);
  assert.match(renderer,/const categoryButtons = orderedCategories\.map/);
  assert.match(renderer,/class="market-category-quick-grid"/);
});

test("Wishlist has a dedicated catalog page and remains available in the shared marketplace dialog", () => {
  assert.match(wishlistHtml,/class="storefront wishlist-page"/);
  assert.match(wishlistHtml,/id="wishlistGrid"/);
  assert.match(wishlistHtml,/js\/pages\/wishlist\.js/);
  assert.match(marketplaceDialogsScript,/function openDialog\(mode\)/);
  assert.match(marketplaceDialogsScript,/mode !== "wishlist"/);
});

test("marketplace header opens the functional Messages dialog without a disabled popover", () => {
  assert.doesNotMatch(script,/Direct messaging is not enabled yet/);
  assert.match(html,/id="headerMessagesToggle"/);
  assert.match(marketplaceDialogsScript,/document\.getElementById\("headerMessagesToggle"\)/);
  assert.match(marketplaceDialogsScript,/openDialog\("messages"\)/);
  assert.doesNotMatch(script,/headerNotificationsToggle/);
});


test("wishlist and messages open compactly, then expand on item or contact selection", () => {
  assert.match(marketplaceDialogsScript,/function setDialogExpanded\(expanded\)/);
  assert.match(marketplaceDialogsScript,/data-wishlist-open/);
  assert.match(marketplaceDialogsScript,/data-wishlist-expand/);
  assert.match(marketplaceDialogsScript,/data-select-demo/);
  assert.match(marketplaceDialogsScript,/setDialogExpanded\(true\)/);
  assert.match(marketplaceDialogsScript,/expandButton\.setAttribute\("aria-pressed", String\(inbox\.expanded\)\)/);
  assert.ok(experienceCss.includes("width: min(480px, calc(100vw - 28px))"));
  assert.ok(experienceCss.includes("width: min(1240px, calc(100vw - 28px))"));
});

test("chat supports Enter-to-send, Shift+Enter new lines, and simple image attachments", () => {
  assert.match(marketplaceDialogsScript,/event\.key === "Enter" && !event\.shiftKey/);
  assert.match(marketplaceDialogsScript,/data-open-image/);
  assert.match(marketplaceDialogsScript,/const viewMode = "full"/);
  assert.match(marketplaceDialogsScript,/id="messageSendButton"[^>]*aria-label="Kirim pesan"/);
  assert.match(marketplaceDialogsScript,/id="messageAttachButton"[^>]*aria-label="Lampirkan gambar"/);
  assert.doesNotMatch(marketplaceDialogsScript,/messageImageMode|data-load-spoiler|data-reveal-spoiler|loadSpoilerPreview/);
  assert.match(messagingAdapter,/async uploadImage/);
  assert.match(messagingAdapter,/async openImage/);
  assert.match(messagingBackend,/async function uploadMessageAttachment/);
  assert.match(messagingBackend,/function serveMessageAttachment/);
  assert.match(messagingDatabase,/CREATE TABLE IF NOT EXISTS message_attachments/);
  assert.match(messagingDatabase,/CREATE TABLE IF NOT EXISTS message_attachment_views/);
});

test("marketplace header avoids scroll-driven layout morphs and expensive filter transitions", () => {
  assert.doesNotMatch(script,/initMarketplaceHeaderScroll|window\.addEventListener\("scroll"/);
  assert.match(uiConsistencyCss,/body\.storefront \.market-header-marketplace[\s\S]*?backdrop-filter: blur\(7px\)/);
  assert.match(uiConsistencyCss,/transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease/);
  assert.match(uiConsistencyCss,/body\.low-performance-device \.market-header-marketplace[\s\S]*?backdrop-filter: none !important/);
  assert.match(experienceCss,/body\.storefront::before\s*\{[^}]*filter:\s*none/s);
  assert.match(experienceCss,/body\.storefront::after\s*\{[^}]*display:\s*none/s);
});

test("messaging API enforces attachment access, file type and one/two-view limits", () => {
  assert.match(messagingBackend,/ATTACHMENT_VIEW_EXPIRED/);
  assert.match(messagingBackend,/UNSUPPORTED_ATTACHMENT_TYPE/);
  assert.match(messagingBackend,/INVALID_ATTACHMENT_IMAGE/);
  assert.match(messagingBackend,/MAX_MESSAGE_ATTACHMENT/);
  assert.match(messagingBackend,/viewer\.id/);
  assert.match(messagingBackend,/Cache-Control":"private, no-store/);
});


test("chat composer uses accessible icon actions and keeps image attachments simple", () => {
  assert.match(marketplaceDialogsScript, /id="messageAttachButton"[^>]*aria-label="Lampirkan gambar"/);
  assert.match(marketplaceDialogsScript, /id="messageSendButton"[^>]*aria-label="Kirim pesan"/);
  assert.match(marketplaceDialogsScript, /const viewMode = "full"/);
  assert.doesNotMatch(marketplaceDialogsScript, /messageImageMode|data-load-spoiler|data-reveal-spoiler|loadSpoilerPreview/);
  assert.match(marketplaceDialogsScript, /data-message-back/);
});

test("message polling preserves the reading position and ignores stale conversation responses", () => {
  assert.match(marketplaceDialogsScript, /selectionSequence/);
  assert.match(marketplaceDialogsScript, /wasNearBottom/);
  assert.match(marketplaceDialogsScript, /selectionToken !== inbox\.selectionSequence/);
  assert.match(marketplaceDialogsScript, /fingerprint\(nextMessages\) !== fingerprint\(inbox\.messages\)/);
});

test("marketplace dialogs and tab controls have lightweight motion with reduced-motion support", () => {
  assert.match(experienceCss, /interpolate-size:\s*allow-keywords/);
  assert.match(experienceCss, /@starting-style/);
  assert.match(experienceCss, /market-feed-tabs button\[aria-pressed="true"\]::after/);
  assert.match(experienceCss, /message-send-button/);
  assert.match(experienceCss, /prefers-reduced-motion:\s*reduce/);
});


test("administrator platform controls are persistent, validated and applied to the actual storefront", async () => {
  assert.match(adminHtml, /data-panel="analytics"/);
  assert.match(adminHtml, /data-panel="layout"/);
  assert.match(adminHtml, /data-panel="audit"/);
  assert.match(adminHtml, /id="analyticsSnapshotForm"/);
  assert.match(adminHtml, /id="platformControlsForm"/);
  assert.match(adminScript, /action:"get_admin_analytics"/);
  assert.match(adminScript, /action:"save_analytics_snapshot"/);
  assert.match(adminScript, /action:"update_platform_controls"/);
  assert.match(adminScript, /setInterval\(\(\)=>void loadAnalytics\(\),30000\)/);
  assert.match(script, /loadStorefrontConfiguration\(\)/);
  assert.match(script, /applyStorefrontLayout\(\)/);
  const rankingSource = await readFile(new URL("../js/core/marketplace-ranking.js", import.meta.url), "utf8");
  assert.match(script, /sortMarketplaceProducts\(items/);
  assert.match(script, /popularity:state\.popularity/);
  assert.match(rankingSource, /popularityValue/);
  assert.match(rankingSource, /popularity\.get\(id\)/);
  assert.match(script, /showDemoWhenEmpty!==false/);
  assert.match(html, /value="recommended" selected/);
});


test("Home presents the twelve circular category shortcuts and Search remains category-free", async () => {
  assert.ok(html.includes('id="categoryList"'));
  assert.ok(html.includes("home-category-discovery.css?v=5"));
  assert.match(homeCategoryCss, /market-category-icon/);
  assert.match(homeCategoryCss, /border-radius: 50%/);
  assert.match(homeCategoryCss, /display: flex/);
  assert.match(homeCategoryCss, /overflow-x: auto/);
  assert.doesNotMatch(await read("search.html"), /searchStoryRail|search-story-section/);
  assert.doesNotMatch(await read("js/pages/search.js"), /buildStoryRail|activateCategory/);
});

test("Explore discovery cards open product details and expose creator actions", () => {
  assert.ok(exploreHtml.includes('id="exploreStoryRail"'));
  assert.ok(exploreHtml.includes('id="exploreFeed"'));
  assert.match(exploreScript, /product\.html\?id=/);
  for (const action of ["like","comment","share","wishlist","follow"]) assert.ok(exploreScript.includes('data-explore-action="' + action + '"'));
  assert.match(exploreCss, /\.explore-card-backdrop/);
  assert.match(exploreCss, /filter:blur\(24px\)/);
  assert.match(exploreCss, /@media \(max-width:680px\)/);
});

test("Public creator profile shows follower/following/product counts and Products/Services tabs", () => {
  for (const id of ["profileFollowers","profileFollowing","profileProductCount","publicProfileTabs"]) assert.ok(publicProfileHtml.includes('id="' + id + '"'));
  for (const tab of ["overview","products","services"]) assert.ok(publicProfileHtml.includes('data-profile-tab="' + tab + '"'));
  assert.match(publicProfileScript, /profile_follows/);
  assert.match(publicProfileScript, /function productsForTab\(\)/);
  assert.match(publicProfileCss, /@media \(max-width:760px\)/);
});


test("Home category browser has exactly twelve unique canonical visual entries", async () => {
  const [marketplace, home, categoryCss] = await Promise.all([
    read("js/pages/marketplace.js"),
    read("index.html"),
    read("css/home-category-discovery.css"),
  ]);
  const visuals = marketplace.slice(marketplace.indexOf("const CATEGORY_VISUALS"), marketplace.indexOf("const DEFAULT_CAMPAIGN_BANNERS"));
  const keys = [...visuals.matchAll(/^\s*(?:"([^"]+)"|([a-z-]+))\s*:\s*\{/gm)].map(match => match[1] || match[2]);
  assert.equal(keys.length, 12);
  assert.equal(new Set(keys).size, 12);
  assert.ok(home.includes('id="categoryList"'));
  assert.match(marketplace, /Object\.keys\(CATEGORY_VISUALS\)\.map/);
  assert.match(categoryCss, /border-radius: 50%/);
  assert.match(categoryCss, /overflow-x: auto/);
  assert.match(categoryCss, /flex: 0 0 clamp\(84px/);
});

test("Search no longer renders a category browser", async () => {
  const [html, script] = await Promise.all([read("search.html"), read("js/pages/search.js")]);
  assert.doesNotMatch(html, /searchStoryRail|search-story-section|clearSearchCategory/);
  assert.doesNotMatch(script, /buildStoryRail|activateCategory|data-search-category/);
  assert.match(html, /mobile-search\.css\?v=5/);
  assert.match(html, /pages\/search\.js\?v=5/);
});


test("Home category shortcuts are centred and retain only circular icons with category names", async () => {
  const categoryStyles = await read("css/home-category-discovery.css");
  const start = html.indexOf('<section class="market-category-section"');
  const end = html.indexOf("</section>", start);
  assert.ok(start >= 0 && end > start, "Category section must exist.");
  const section = html.slice(start, end);
  assert.doesNotMatch(section, /<h2>|Explore categories|FIND YOUR NEXT|View the full marketplace|market-kicker|<p>/);
  assert.match(section, /aria-label="Marketplace categories"/);
  assert.match(categoryStyles, /display:\s*flex/);
  assert.match(categoryStyles, /overflow-x:\s*auto/);
  assert.match(categoryStyles, /border-radius:\s*50%/);
  assert.match(categoryStyles, /justify-content:\s*safe center/);
  assert.match(categoryStyles, /margin-inline:\s*auto/);
  assert.match(categoryStyles, /flex: 0 0 clamp\(84px/);
  assert.match(script, /class="market-category-quick-grid"/);
  assert.match(script, /data-category=/);
});

test("Chat contact kebab menu exposes real actions and keyboard/outside-close behavior", () => {
  assert.match(marketplaceDialogsScript, /function messageKebabMenu\(selection\)/);
  assert.match(marketplaceDialogsScript, /aria-haspopup="menu"/);
  for (const action of ["pin","search","copy-contact","export","clear-draft","report","archive","block"]) {
    assert.match(marketplaceDialogsScript, new RegExp('data-message-menu-action="' + action + '"'), "Missing Chat menu action: " + action);
  }
  assert.match(marketplaceDialogsScript, /function closeMessageMenu\(/);
  assert.match(marketplaceDialogsScript, /function setMessageMenuOpen\(/);
  assert.match(marketplaceDialogsScript, /navigator\.clipboard\?\.writeText/);
  assert.match(marketplaceDialogsScript, /download = "gicomm-chat-"/);
  assert.match(marketplaceDialogsScript, /event\.key === "Escape"/);
  assert.match(marketplaceDialogsScript, /!event\.target\.closest\("\.message-menu-wrap"\)/);
  assert.doesNotMatch(marketplaceDialogsScript, /data-message-pin/);
  assert.doesNotMatch(marketplaceDialogsScript, /headerProductLibraryToggle/);
});

test("Workspace windows use one bounded box model in normal and expanded modes", async () => {
  const windowStyles = await read("css/marketplace-window-refinement.css");
  assert.match(windowStyles, /width: min\(760px, calc\(100vw - 64px\)\)/);
  assert.match(windowStyles, /width: min\(930px, calc\(100vw - 64px\)\)/);
  assert.match(windowStyles, /\.gicomm-workspace-dialog\.is-expanded/);
  assert.match(windowStyles, /max-width: min\(1280px, calc\(100vw - 88px\)\)/);
  assert.match(windowStyles, /\.gicomm-workspace-dialog\[data-mode="wishlist"\] \.wishlist-dialog-list/);
  assert.match(windowStyles, /\.message-menu-dropdown:not\(\[hidden\]\)/);
  assert.match(windowStyles, /@media \(max-width: 640px\)/);
});


test("conversation search is hidden until requested from the kebab menu", () => {
  assert.match(marketplaceDialogsScript, /id="messageThreadSearchBar" hidden/);
  assert.match(marketplaceDialogsScript, /function setConversationSearchOpen\(open\)/);
  assert.match(marketplaceDialogsScript, /if \(action === "search"\) \{\s*setConversationSearchOpen\(true\)/);
  assert.match(marketplaceDialogsScript, /data-message-search-close/);
  assert.match(marketplaceDialogsScript, /inbox\.threadQuery = ""/);
});

test("signed-in wishlist filters local demo IDs before UUID database lookups", async () => {
  const helper = await read("js/components/wishlist.js");
  const standalone = await read("js/pages/wishlist.js");
  assert.match(helper, /export function isPersistentProductId/);
  assert.match(marketplaceDialogsScript, /wishlist\.ids\.filter\(isPersistentProductId\)/);
  assert.match(marketplaceDialogsScript, /\.in\("id", persistentIds\)/);
  assert.match(standalone, /state\.savedIds\.filter\(isPersistentProductId\)/);
  assert.match(standalone, /\.in\("id", persistentIds\)/);
  assert.match(standalone, /assetIds = persistentIds\.slice/);
});

test("Your Product tab remains functional and reads verified purchases only", () => {
  assert.match(html, /data-dialog-mode="library"/);
  assert.match(marketplaceDialogsScript, /platform\.commerce\.getLibrary\(\)/);
  assert.match(marketplaceDialogsScript, /file\.open_enabled === true && library\.storageReady/);
});
