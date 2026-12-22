import { initSitePreferences } from "../components/i18n.js";
import { initMarketplaceHeaderScroll } from "../components/interactions.js";

initSitePreferences();
await import("../components/marketplace-dialogs.js?v=6");
initMarketplaceHeaderScroll();
