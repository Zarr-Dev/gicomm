import { initSitePreferences } from "../components/i18n.js?v=2";
import { initMarketplaceHeaderScroll } from "../components/interactions.js";

initSitePreferences();
await import("../components/marketplace-dialogs.js?v=7");
initMarketplaceHeaderScroll();
