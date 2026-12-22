import { initSitePreferences } from "../components/i18n.js";
import { initMarketplaceHeaderScroll } from "../components/interactions.js";

initSitePreferences();
initMarketplaceHeaderScroll();
await import("../components/marketplace-dialogs.js?v=6");
