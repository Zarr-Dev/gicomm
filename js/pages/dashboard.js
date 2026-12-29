import { platform } from "../core/platform.js";
import { inspectMarketplaceContent } from "../core/content-safety.js";
import { querySupabasePublicCatalog } from "../adapters/supabase-public.js";
import { migrateGuestWishlist } from "../components/wishlist.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion, initMarketplaceHeaderScroll } from "../components/interactions.js";
import {
  initSitePreferences,
  SUPPORTED_LANGUAGES,
  getCurrentLanguage,
  getSiteTheme,
  setSiteLanguage,
  setSiteTheme,
} from "../components/i18n.js?v=2";
import { isDemoUser, demoModeDescription } from "../components/demo-mode.js";
import { formatPrice, bindCurrencyControl } from "../components/currency.js";
initSitePreferences();
initMotion();
initMarketplaceHeaderScroll();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const guestWishlistMigration = await migrateGuestWishlist(platform, user);
if (guestWishlistMigration.error) {
  console.warn("Some guest wishlist items could not be moved to the account:", guestWishlistMigration.error);
}
const role = user.app_metadata?.role || "buyer";
const $ = (selector) => document.querySelector(selector);
const displayName =
  authContext.profile?.display_name ||
  user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Gicomm user";
const profileNameInput = $("#profileName");
const profileBioInput = $("#profileBio");
const profileWebsiteInput = $("#profileWebsite");
const profileUsernameInput = $("#profileUsername");
const profileSaveButton = $("#saveProfile");
const profileMessage = $("#profileMessage");
const profileAvatarInput = $("#profileAvatarInput");
const profileAvatarImage = $("#profileAvatarImage");
const profileAvatarInitials = $("#profileAvatarInitials");
const dashboardHeaderAvatarImage = $("#dashboardHeaderAvatarImage");
const dashboardAvatarInitials = $("#dashboardAvatarInitials");
let selectedAvatarFile = null;
let avatarPreviewUrl = "";

function initialsFor(value) {
  return String(value || "G").trim().split(/\s+/).filter(Boolean).slice(0,2)
    .map((part) => part[0].toUpperCase()).join("") || "G";
}

function applyProfileAvatar(source = "") {
  const hasImage = Boolean(source);
  for (const image of [profileAvatarImage, dashboardHeaderAvatarImage]) {
    if (!image) continue;
    if (hasImage) {
      image.src = source;
      image.hidden = false;
    } else {
      image.removeAttribute("src");
      image.hidden = true;
    }
  }
  if (profileAvatarInitials) profileAvatarInitials.hidden = hasImage;
  if (dashboardAvatarInitials) dashboardAvatarInitials.hidden = hasImage;
}

function setProfileInitials(value) {
  const initials = initialsFor(value);
  if (profileAvatarInitials) profileAvatarInitials.textContent = initials;
  if (dashboardAvatarInitials) dashboardAvatarInitials.textContent = initials;
}

$("#accountWelcome").textContent = ", " + displayName + ".";
$("#profileDisplayName").textContent = displayName;
const publicProfileLink = $("#publicProfileLink");
if (publicProfileLink) publicProfileLink.href = "profile.html?id=" + encodeURIComponent(String(user.id));
$("#profileEmail").textContent = user.email || "";
setProfileInitials(displayName);
applyProfileAvatar(authContext.profile?.avatar_path || "");

profileNameInput.value = displayName;
profileBioInput.value = authContext.profile?.bio || "";
profileWebsiteInput.value = authContext.profile?.website_url || "";
profileUsernameInput.value = authContext.profile?.username || "";

function updateProfileCompletion() {
  const fields = [
    profileNameInput.value.trim(),
    profileUsernameInput.value.trim(),
    profileBioInput.value.trim(),
    profileWebsiteInput.value.trim(),
    authContext.profile?.avatar_path || selectedAvatarFile,
  ];
  const percent = Math.round(fields.filter(Boolean).length / fields.length * 100);
  $("#profileCompletionPercent").textContent = percent + "%";
  $("#profileCompletionBar").style.width = percent + "%";
}
updateProfileCompletion();
[profileNameInput,profileBioInput,profileWebsiteInput].forEach((input) => input.addEventListener("input",updateProfileCompletion));

profileAvatarInput?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const allowedTypes = new Set(["image/jpeg","image/png","image/webp"]);
  if (!allowedTypes.has(file.type)) {
    profileMessage.textContent = "Choose a PNG, JPEG, or WebP image.";
    profileMessage.dataset.kind = "error";
    profileAvatarInput.value = "";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    profileMessage.textContent = "Profile images must be 5 MB or smaller.";
    profileMessage.dataset.kind = "error";
    profileAvatarInput.value = "";
    return;
  }
  selectedAvatarFile = file;
  if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
  avatarPreviewUrl = URL.createObjectURL(file);
  applyProfileAvatar(avatarPreviewUrl);
  profileMessage.textContent = "Image preview ready. Save your profile to upload it.";
  profileMessage.dataset.kind = "success";
  updateProfileCompletion();
});

profileSaveButton.addEventListener("click", async () => {
  profileMessage.textContent = "";
  profileSaveButton.disabled = true;
  try {
    let avatarPath = authContext.profile?.avatar_path || "";
    let temporaryDemoAvatar = false;
    if (selectedAvatarFile) {
      if (isDemoUser(user)) {
        temporaryDemoAvatar = true;
      } else {
        const upload = await platform.uploadProfileAvatar(user.id, selectedAvatarFile);
        if (upload.error) throw upload.error;
        avatarPath = upload.data?.avatar_path || upload.data?.avatar_url || avatarPath;
        if (!avatarPath) throw new Error("The server did not return a profile image URL.");
      }
    }

    const profile = await platform.updateProfile(user.id, {
      display_name: profileNameInput.value.trim(),
      bio: profileBioInput.value.trim(),
      website_url: profileWebsiteInput.value.trim(),
    });
    authContext.profile = {
      ...(authContext.profile || {}),
      ...(profile || {}),
      avatar_path: avatarPath || authContext.profile?.avatar_path || "",
    };
    $("#accountWelcome").textContent = ", " + (profile?.display_name || profileNameInput.value.trim()) + ".";
    $("#profileDisplayName").textContent = profile?.display_name || profileNameInput.value.trim();
    setProfileInitials(profile?.display_name || profileNameInput.value.trim());

    if (selectedAvatarFile && !temporaryDemoAvatar) {
      selectedAvatarFile = null;
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
      avatarPreviewUrl = "";
      applyProfileAvatar(avatarPath);
      profileAvatarInput.value = "";
    }
    updateProfileCompletion();
    profileMessage.textContent = temporaryDemoAvatar
      ? "Profile saved. The image is a temporary demo preview; sign in with a real account to upload it."
      : "Profile and photo saved successfully.";
    profileMessage.dataset.kind = "success";
  } catch (error) {
    profileMessage.textContent = error.message || "Profile could not be saved.";
    profileMessage.dataset.kind = "error";
  } finally {
    profileSaveButton.disabled = false;
  }
});

for (const image of [profileAvatarImage,dashboardHeaderAvatarImage]) {
  image?.addEventListener("error", () => {
    image.hidden = true;
    if (image === profileAvatarImage && profileAvatarInitials) profileAvatarInitials.hidden = false;
    if (image === dashboardHeaderAvatarImage && dashboardAvatarInitials) dashboardAvatarInitials.hidden = false;
  });
}

const activities = $(".activities");
const tabTitle = $("#tabTitle");
const tabSubtitle = $("#tabSub");
let sellerListings = [];
let editingProductId = null;

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[character]));
}

function money(value) {
  return formatPrice(value,"IDR");
}

let panelRenderGeneration = 0;
function isPanelCurrent(generation, tabName) {
  return generation === panelRenderGeneration &&
    document.querySelector('.dash-tab-list [data-tab="' + tabName + '"]')?.getAttribute("aria-selected") === "true";
}
function showContent(title, subtitle, content) {
  panelRenderGeneration += 1;
  tabTitle.textContent = title;
  tabSubtitle.textContent = subtitle;
  activities.innerHTML = content;
  activities.classList.remove("tab-content-enter");
  requestAnimationFrame(()=>activities.classList.add("tab-content-enter"));
  return panelRenderGeneration;
}

function setStat(index, label, value, note) {
  const card = document.querySelectorAll(".stats>div")[index];
  if (!card) return;
  card.querySelector("small").textContent = label;
  card.querySelector("strong").textContent = value;
  card.querySelector("span").textContent = note;
}

setStat(0,"Saved","—","Loading saved products");
setStat(1,"Library","0","Digital delivery is not active");
setStat(2,"Orders","0","Checkout is not active");
setStat(3,role === "seller" ? "Listings" : "Seller application",role === "seller" ? "—" : "Available",role === "seller" ? "Your digital products" : "Apply from the Become a Seller tab");
setStat(4,"Messages","—","Loading your inbox");

const sections = {
  Overview:{
    title:role==="seller"?"Seller dashboard":"Buyer dashboard",
    subtitle:role==="seller"?"Your account, listings, and marketplace activity.":"Your account, saved products, and marketplace activity.",
    content:role==="seller"
      ?"<div class='seller-empty'><b>Your Gicomm Seller workspace is ready</b><p>Manage your creator listings in Seller Studio.</p><button type='button' data-open-tab='Selling'>Open Seller Studio</button></div>"
      :"<div class='buyer-hub'>"+
        "<section class='buyer-hub-welcome'><span class='eyebrow'>BUYER WORKSPACE</span><h4>Your digital discovery space</h4><p>Keep track of saved products, contact creators, and manage your account from one place.</p></section>"+
        "<div class='buyer-hub-actions'>"+
          "<a href='index.html#catalog'><span class='buyer-action-icon'><svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='10.5' cy='10.5' r='6.5'/><path d='m16 16 5 5'/></svg></span><strong>Explore marketplace</strong><small>Discover digital products</small></a>"+
          "<button type='button' data-open-tab='Saved'><span class='buyer-action-icon'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.4Z'/></svg></span><strong>Saved collection</strong><small>Return to your wishlist</small></button>"+
          "<a href='messages.html'><span class='buyer-action-icon'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 5h16v12H9l-5 4z'/><path d='M8 10h8M8 13h5'/></svg></span><strong>Messages</strong><small>Talk with Gicomm members</small></a>"+
          "<button type='button' data-open-tab='Settings'><span class='buyer-action-icon'><svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/></svg></span><strong>Account settings</strong><small>Profile and preferences</small></button>"+
        "</div>"+
        "<div class='buyer-feature-status'><article><b>My Library</b><span>Available after digital delivery launches.</span></article><article><b>Orders</b><span>Checkout and payment are not active yet.</span></article></div>"+
        "<div class='buyer-seller-teaser'><div><strong>Build your creator presence</strong><p>Apply for a Seller profile, explain what you plan to offer, and choose your preferred payout method. Admin review is required before Seller access is enabled.</p></div><button type='button' data-open-tab='Selling'>Become a Seller ↗</button></div>"+
      "</div>",
  },
  "My Library":{
    title:"My library",
    subtitle:"The products you acquire will appear here.",
    content:"<div class='seller-empty'><b>Digital library is not active yet</b><p>Purchases and secure downloads will appear here after checkout and digital delivery are enabled. No purchases are being processed yet.</p><a href='index.html#catalog'>Explore products ↗</a></div>",
  },
  Saved:{
    title:"Saved products",
    subtitle:"Digital products you want to revisit.",
    content:"<p class='muted'>Loading wishlist...</p>",
  },
  Messages:{
    title:"Messages",
    subtitle:"Your conversations with Gicomm members and creators.",
    content:"<div class='buyer-message-panel'><div class='buyer-action-icon'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 5h16v12H9l-5 4z'/><path d='M8 10h8M8 13h5'/></svg></div><h4>Keep your conversations in one place</h4><p>Open the Gicomm inbox to continue existing chats or start a conversation with another member.</p><a class='primary' href='index.html?panel=messages'>Open messages inbox ↗</a></div>",
  },
  Orders:{
    title:"Orders",
    subtitle:"Checkout and payment are not enabled yet.",
    content:"<div class='seller-empty'><b>No order system yet</b><p>Gicomm does not accept or process payments at this stage.</p></div>",
  },
  Selling:{
    title:"Seller access",
    subtitle:role==="seller"?"Manage listings in Seller Studio.":"Apply to become a Seller after joining as a Buyer.",
    content:"",
  },
  Settings:{
    title:"Account settings",
    subtitle:"Manage your account status and marketplace preferences.",
    content:"<p class='muted'>Loading account settings…</p>",
  },
};

async function renderAccountSettings() {
  const generation=showContent(sections.Settings.title,sections.Settings.subtitle,"<p class='muted'>Loading account settings…</p>");
  const categoriesResult=await platform.from("categories").select("slug,name").eq("is_active",true).order("name");
  if(!isPanelCurrent(generation,"Settings")) return;
  if(categoriesResult.error) {
    activities.innerHTML="<div class='seller-empty'><b>Account settings could not be loaded</b><p>"+escapeHTML(categoriesResult.error.message)+"</p></div>";
    return;
  }
  const profile=authContext.profile||{};
  const favoriteCategories=new Set(profile.favorite_categories||[]);
  const categoryChoices=(categoriesResult.data||[]).map((category)=>
    "<label class='seller-category-choice'><input type='checkbox' name='accountFavoriteCategory' value='"+escapeHTML(category.slug)+"'"+(favoriteCategories.has(category.slug)?" checked":"")+"><span data-i18n-skip>"+escapeHTML(category.name)+"</span></label>"
  ).join("");
  const discoveryOptions=[
    ["","Choose if you like (optional)"],["search_engine","Search"],["social_media","Social media"],
    ["friend","A friend"],["creator","A creator"],["other","Somewhere else"],
  ].map(([value,label])=>"<option value='"+value+"'"+(profile.discovery_source===value?" selected":"")+">"+label+"</option>").join("");
  const languageOptions=SUPPORTED_LANGUAGES.map((language)=>
    "<option value='"+language.code+"'"+(getCurrentLanguage()===language.code?" selected":"")+">"+escapeHTML(language.label)+"</option>"
  ).join("");
  const demo=isDemoUser(user);
  const status=user.is_active===false?"Inactive":"Active";
  activities.innerHTML=
    "<div class='account-status-card'><span class='account-status-dot' aria-hidden='true'></span><div><b>Account "+status+"</b><p>Email: "+escapeHTML(user.email||"—")+" · Role: "+escapeHTML(role)+"</p></div></div>"+
    (demo
      ? "<div class='account-demo-mode-note'><strong>Demo account · This browser only</strong><p>"+escapeHTML(demoModeDescription)+"</p><small>Use the same email or username and password when signing in again on this browser.</small></div>"
      : "<div class='account-demo-mode-note is-connected'><strong>Connected account</strong><p>Your account is using the configured Gicomm service.</p></div>")+
    "<section class='account-display-settings'><div class='seller-form-heading'><span class='eyebrow'>DISPLAY</span><h3>Language and appearance</h3><p>These settings apply across the Gicomm website on this browser.</p></div>"+
      "<div class='account-display-settings-grid'><label>Website language<select id='accountLanguage'>"+languageOptions+"</select></label>"+
      "<label>Appearance<select id='accountTheme'><option value='light'"+(getSiteTheme()==="light"?" selected":"")+">Light</option><option value='dark'"+(getSiteTheme()==="dark"?" selected":"")+">Dark</option></select></label></div>"+
      "<label class='gicomm-currency-control'><span>Display currency</span><select id='accountCurrencyPreference'><option value='auto'>Automatic · follows language</option><option value='IDR'>IDR · Indonesian rupiah</option><option value='USD'>USD · US dollar</option></select></label>"+
      "<p class='account-display-settings-help'>Your language and theme preferences are saved locally in this browser and apply to the marketplace, wishlist, chat interface, dashboard, and account pages.</p>"+
    "</section>"+
    "<form id='accountPreferencesForm' class='seller-workspace-form account-preferences-form'>"+
      "<div class='seller-form-heading'><span class='eyebrow'>YOUR PREFERENCES</span><h3>Make Gicomm yours</h3><p>Choose up to three favorite categories. You can update these anytime.</p></div>"+
      "<fieldset class='seller-category-group'><legend>Favorite categories</legend><div class='seller-category-grid'>"+(categoryChoices||"<p class='muted'>No active categories are available.</p>")+"</div></fieldset>"+
      "<label>Where did you find Gicomm?<select id='accountDiscoverySource'>"+discoveryOptions+"</select></label>"+
      "<p id='accountPreferencesMessage' class='profile-message' role='status' aria-live='polite'></p>"+
      "<button type='submit' class='primary' id='saveAccountPreferences'>Save preferences</button>"+
      "<p><a href='policies.html'>Review Gicomm policies ↗</a></p>"+
    "</form>"+
    "<form id='accountSecurityForm' class='seller-workspace-form account-security-form'>"+
      "<div class='seller-form-heading'><span class='eyebrow'>ACCOUNT SECURITY</span><h3>Update password</h3><p>Use at least 12 characters. You will need to sign in again after changing it.</p></div>"+
      "<label>New password<input id='accountNewPassword' type='password' minlength='12' autocomplete='new-password' required></label>"+
      "<label>Confirm new password<input id='accountConfirmPassword' type='password' minlength='12' autocomplete='new-password' required></label>"+
      "<p id='accountSecurityMessage' class='profile-message' role='status' aria-live='polite'></p>"+
      "<button type='submit' class='primary' id='updateAccountPassword'>Update password</button>"+
    "</form>";
  bindCurrencyControl("accountCurrencyPreference");
  $("#accountLanguage").addEventListener("change",(event)=>{
    if(setSiteLanguage(event.target.value)) {
      const label=$("#accountPreferencesMessage");
      label.textContent="Website language updated.";
      label.dataset.kind="success";
    }
  });
  $("#accountTheme").addEventListener("change",(event)=>{
    setSiteTheme(event.target.value);
    const label=$("#accountPreferencesMessage");
    label.textContent="Appearance updated.";
    label.dataset.kind="success";
  });
  $("#accountPreferencesForm").addEventListener("change",(event)=>{
    if(event.target.name!=="accountFavoriteCategory") return;
    const checked=[...activities.querySelectorAll("input[name='accountFavoriteCategory']:checked")];
    if(checked.length>3) {
      event.target.checked=false;
      const message=$("#accountPreferencesMessage");
      message.textContent="Choose up to three favorite categories.";
      message.dataset.kind="error";
    } else {
      $("#accountPreferencesMessage").textContent="";
    }
  });
  $("#accountPreferencesForm").addEventListener("submit",async(event)=>{
    event.preventDefault();
    const button=$("#saveAccountPreferences"),message=$("#accountPreferencesMessage");
    const selected=[...activities.querySelectorAll("input[name='accountFavoriteCategory']:checked")].map((input)=>input.value);
    if(selected.length>3) {
      message.textContent="Choose up to three favorite categories.";
      message.dataset.kind="error";
      return;
    }
    button.disabled=true;
    message.textContent="";
    try {
      const updated=await platform.updateProfile(user.id,{
        display_name:profileNameInput.value.trim(),
        bio:profileBioInput.value.trim(),
        website_url:profileWebsiteInput.value.trim(),
        favorite_categories:selected,
        discovery_source:$("#accountDiscoverySource").value,
      });
      authContext.profile={...profile,...updated};
      message.textContent="Your account preferences are saved.";
      message.dataset.kind="success";
    } catch(error) {
      message.textContent=error.message||"Your preferences could not be saved.";
      message.dataset.kind="error";
    } finally {
      button.disabled=false;
    }
  });
  $("#accountSecurityForm").addEventListener("submit",async(event)=>{
    event.preventDefault();
    const password=$("#accountNewPassword").value;
    const confirmation=$("#accountConfirmPassword").value;
    const message=$("#accountSecurityMessage");
    const button=$("#updateAccountPassword");
    if(password.length<12) {
      message.textContent="Use a password with at least 12 characters.";
      message.dataset.kind="error";
      return;
    }
    if(password!==confirmation) {
      message.textContent="The passwords do not match.";
      message.dataset.kind="error";
      return;
    }
    button.disabled=true;
    message.textContent="";
    try {
      const result=await platform.auth.updateUser({password});
      if(result.error) throw result.error;
      message.textContent="Password updated. Please sign in again.";
      message.dataset.kind="success";
      window.location.assign("login.html?password=updated");
    } catch(error) {
      message.textContent=error.message||"Password could not be updated.";
      message.dataset.kind="error";
    } finally {
      button.disabled=false;
    }
  });
}

async function loadBuyerSummary() {
  const saved=await platform.from("saved_products").select("product_id");
  if(saved.error) {
    setStat(0,"Saved","—","Could not load saved products");
  } else {
    setStat(0,"Saved",String(saved.data?.length||0),"Products in your list");
  }
  if(role==="seller") {
    const listings=await platform.from("products").select("id",{count:"exact",head:true}).eq("seller_id",user.id);
    if(listings.error) setStat(3,"Listings","—","Could not load your listings");
    else setStat(3,"Listings",String(listings.count||0),"Your digital products");
  } else if(role==="buyer") {
    setStat(3,"Seller application","Available","Apply from the Become a Seller tab");
  }
  if(role!=="buyer"&&role!=="seller")return;
  if(isDemoUser(user)) {
    setStat(4,"Messages","Preview","Demo inbox only");
    return;
  }
  const inbox=await platform.messages.listConversations();
  if(inbox.error) {
    setStat(4,"Messages","—","Inbox is currently unavailable");
  } else {
    const conversations=inbox.data||[];
    const unread=conversations.reduce((sum,item)=>sum+Number(item.unread_count||0),0);
    setStat(4,"Messages",String(unread),conversations.length+" conversation(s) · unread messages");
  }
}

async function renderSavedProducts() {
  const generation=showContent("Saved products","Digital products you want to revisit.","<p class='muted'>Loading wishlist...</p>");
  const savedResult = await platform.from("saved_products")
    .select("product_id,created_at").order("created_at",{ascending:false});
  if (!isPanelCurrent(generation,"Saved")) return;
  if (savedResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Wishlist could not be loaded</b><p>"+escapeHTML(savedResult.error.message)+"</p></div>";
    return;
  }
  const ids = (savedResult.data || []).map((row) => row.product_id);
  if (!ids.length) {
    setStat(0,"Saved","0","Products in your list");
    activities.innerHTML = "<div class='seller-empty'><b>Your wishlist is empty</b><p>Save products from the marketplace to find them here later.</p><a href='index.html#catalog'>Explore products ↗</a></div>";
    return;
  }
  const productsResult = await platform.from("products")
    .select("id,title,slug,description,price,currency,category_id,product_type_id")
    .in("id",ids).eq("status","published");
  if (!isPanelCurrent(generation,"Saved")) return;
  if (productsResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Products could not be loaded</b><p>"+escapeHTML(productsResult.error.message)+"</p></div>";
    return;
  }
  const productsById = new Map((productsResult.data || []).map((product) => [product.id, product]));
  const products = ids.map((id) => productsById.get(id)).filter(Boolean);
  setStat(0,"Saved",String(products.length),"Available products in your list");
  const namesResult = await platform.from("categories").select("id,name");
  if (!isPanelCurrent(generation,"Saved")) return;
  const categories = new Map((namesResult.data || []).map((row) => [row.id,row.name]));
  activities.innerHTML = products.length
    ? "<div class='saved-product-list'>"+products.map((product) =>
        "<a class='saved-product-row' href='product.html?id="+encodeURIComponent(product.id)+"'>"+
          "<span class='saved-product-mark'>G</span>"+
          "<span class='saved-product-copy'><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(categories.get(product.category_id) || "Digital product")+" · "+money(product.price)+"</small></span>"+
          "<span class='saved-product-open'>View ↗</span>"+
        "</a>"
      ).join("")+"</div><a class='primary saved-wishlist-open' href='wishlist.html'>Open full wishlist ↗</a>"
    : "<div class='seller-empty'><b>Products are no longer available</b><p>Products removed from the marketplace are not shown in a public wishlist.</p></div>";
}

async function renderSellerApplication() {
  const generation=showContent("Become a Seller","Apply for Seller access from your existing Buyer account. Admin approval is required.","<p class='muted'>Loading Seller application…</p>");
  if(role!=="buyer") {
    activities.innerHTML="<div class='seller-empty'><b>Seller applications are for Buyer accounts.</b><p>Open Seller Studio to manage your listings.</p></div>";
    return;
  }
  setStat(3,"Seller application","Ready","Complete your creator profile");
  const [settingsResult,applicationResult,categoriesResult]=await Promise.all([
    platform.marketplace.getSettings(),
    platform.marketplace.getMySellerApplication(),
    platform.from("categories").select("id,name,description").eq("is_active",true).order("name"),
  ]);
  if(!isPanelCurrent(generation,"Selling")) return;
  if(settingsResult.error||applicationResult.error||categoriesResult.error) {
    const failure=settingsResult.error||applicationResult.error||categoriesResult.error;
    activities.innerHTML="<div class='seller-empty'><b>Seller application could not be loaded.</b><p>"+escapeHTML(failure.message||"Please try again.")+"</p></div>";
    return;
  }
  const settings=settingsResult.data||{};
  const application=applicationResult.data;
  const categories=categoriesResult.data||[];
  const demo=isDemoUser(user)||applicationResult.demo;
  const enabled=settings.seller_applications_enabled!=="0"&&settings.seller_applications_enabled!==false;
  const onboardingReady=settings.seller_onboarding_ready!==false;
  if(application?.status==="approved") {
    activities.innerHTML="<div class='seller-application-state is-approved'><span class='eyebrow'>SELLER APPLICATION</span><h4>Application approved</h4><p>Your Seller access has been approved. Refresh your account session to open Seller Studio.</p><button class='primary' id='refreshSellerRole' type='button'>Refresh account ↗</button></div>";
    $("#refreshSellerRole").addEventListener("click",()=>window.location.reload());
    setStat(3,"Seller access","Approved","Refresh to enter Seller Studio");
    return;
  }
  if(application?.status==="pending") {
    activities.innerHTML="<div class='seller-application-state is-pending'><span class='eyebrow'>APPLICATION STATUS</span><h4>Awaiting Admin review</h4><p>Your application for <strong data-i18n-skip>"+escapeHTML(application.store_name)+"</strong> was received. Admin will review your store profile, categories, experience, and payout preference.</p><p class='seller-application-hint'>Your account remains a Buyer until Admin approval. You do not need to submit another application.</p><button type='button' class='secondary' id='refreshSellerApplication'>Check status</button></div>";
    $("#refreshSellerApplication").addEventListener("click",()=>void renderSellerApplication());
    setStat(3,"Seller application","Pending","Awaiting Admin review");
    return;
  }
  const motivationOptions=[
    ["sell_digital_products","Sell digital products"],
    ["offer_services","Offer online services"],
    ["monetize_skills","Earn from skills and expertise"],
    ["build_brand","Build a creator or business brand"],
    ["grow_audience","Grow an audience and customer base"],
    ["support_community","Share useful work with a community"],
  ];
  const categoryMarkup=categories.map((category)=>
    "<label class='seller-category-choice'><input type='checkbox' name='sellerCategory' value='"+escapeHTML(category.id)+"'"+((application?.category_ids||[]).includes(category.id)?" checked":"")+"><span><strong data-i18n-skip>"+escapeHTML(category.name)+"</strong><small data-i18n-skip>"+escapeHTML(category.description||"Digital marketplace category")+"</small></span></label>"
  ).join("");
  const motivationMarkup=motivationOptions.map(([value,label])=>
    "<label class='seller-category-choice'><input type='checkbox' name='sellerMotivation' value='"+value+"'"+((application?.motivation_codes||[]).includes(value)?" checked":"")+"><span>"+label+"</span></label>"
  ).join("");
  const experience=application?.experience_level||"beginner";
  const payout=application?.payout_method||"configure_later";
  const reviewNote=application?.status==="rejected"
    ? "<div class='seller-application-review'><b>Admin feedback</b><p data-i18n-skip>"+escapeHTML(application.review_note||"Please update your application and submit again.")+"</p></div>"
    : "";
  const disabledNote=demo
    ? "<div class='account-demo-mode-note'><strong>Demo account</strong><p>Demo accounts can preview this form but cannot submit a real Seller application.</p></div>"
    : !enabled||!onboardingReady
      ? "<div class='account-demo-mode-note'><strong>Seller applications are temporarily unavailable</strong><p>The form is ready, but the connected backend has not enabled Seller onboarding yet.</p></div>"
      : "";
  const policyText=String(settings.seller_policy_text||"Seller applicants must describe their digital business, choose active categories, and follow Gicomm marketplace rules.");
  const policyVersion=String(settings.seller_policy_version||"");
  activities.innerHTML=
    "<div class='seller-application-intro'><span class='eyebrow'>CREATOR ONBOARDING</span><h4>Turn your digital work into a Gicomm storefront.</h4><p>Use your current Buyer account. Complete this application, then wait for Admin review before Seller tools are unlocked.</p></div>"+
    reviewNote+disabledNote+
    "<form id='sellerApplicationForm' class='seller-workspace-form seller-application-form'>"+
      "<div class='seller-form-heading'><span class='eyebrow'>01 · STORE PROFILE</span><h3>Tell us about your store</h3><p>Help buyers and Gicomm understand what you create.</p></div>"+
      "<label>Store or creator name<input id='sellerApplicationStore' maxlength='80' minlength='3' required value='"+escapeHTML(application?.store_name||"")+"' placeholder='Example: Azhar Digital Studio'></label>"+
      "<label>Business and product description<textarea id='sellerApplicationDescription' maxlength='1500' minlength='30' rows='5' required placeholder='Describe what you create, who it helps, how products or services are delivered, and why your work is useful.'>"+escapeHTML(application?.business_description||"")+"</textarea><small>30–1,500 characters. Be specific and accurate.</small></label>"+
      "<label>Portfolio or website (optional)<input id='sellerApplicationPortfolio' type='url' maxlength='2000' placeholder='https://your-portfolio.example' value='"+escapeHTML(application?.portfolio_url||"")+"'><small>Use HTTPS. Do not submit private account credentials.</small></label>"+
      "<fieldset class='seller-category-group'><legend>02 · WHAT WILL YOU OFFER? (Choose 1–6 categories)</legend><div class='seller-category-grid'>"+(categoryMarkup||"<p>No active categories are available.</p>")+"</div></fieldset>"+
      "<fieldset class='seller-category-group'><legend>03 · WHY DO YOU WANT TO BECOME A SELLER? (Choose 1–3 reasons)</legend><div class='seller-category-grid'>"+motivationMarkup+"</div></fieldset>"+
      "<label>04 · Your experience<select id='sellerApplicationExperience' required><option value='beginner'"+(experience==="beginner"?" selected":"")+">I am just starting</option><option value='some_experience'"+(experience==="some_experience"?" selected":"")+">I have some experience</option><option value='experienced'"+(experience==="experienced"?" selected":"")+">I already create or sell digital work</option></select></label>"+
      "<fieldset class='seller-category-group'><legend>05 · HOW WOULD YOU PREFER TO RECEIVE PAYOUTS LATER?</legend><div class='seller-category-grid'>"+
        "<label class='seller-category-choice'><input type='radio' name='sellerPayoutMethod' value='e_wallet'"+(payout==="e_wallet"?" checked":"")+"><span><strong>E-wallet</strong><small>Preference only. No wallet ID or password is collected.</small></span></label>"+
        "<label class='seller-category-choice'><input type='radio' name='sellerPayoutMethod' value='bank_transfer'"+(payout==="bank_transfer"?" checked":"")+"><span><strong>Bank transfer</strong><small>Preference only. No account number or card details are collected.</small></span></label>"+
        "<label class='seller-category-choice'><input type='radio' name='sellerPayoutMethod' value='configure_later'"+(payout==="configure_later"?" checked":"")+"><span><strong>Set up later</strong><small>Choose a payout method after a secure payout service is available.</small></span></label>"+
      "</div></fieldset>"+
      "<div class='seller-application-security'><strong>Security note</strong><p>Seller registration does not require card or wallet credentials. Never enter a card number, bank account number, PIN, OTP, or wallet password here. Payout setup will use a separate secure provider flow in a later release.</p></div>"+
      "<details class='seller-policy-details'><summary><span>Read Seller policy</span> · <span data-i18n-skip>"+escapeHTML(policyVersion||"Draft")+"</span></summary><p data-i18n-skip>"+escapeHTML(policyText)+"</p><small>Current policy wording is a working draft and should be reviewed before public launch.</small></details>"+
      "<label class='seller-policy-consent'><input id='sellerApplicationConsent' type='checkbox' required><span>I have read the Seller policy and confirm that my store information and product distribution rights are accurate.</span></label>"+
      "<p id='sellerApplicationMessage' class='profile-message' role='status' aria-live='polite'></p>"+
      "<div class='seller-form-actions'><button class='primary' type='submit' id='submitSellerApplication' "+(demo||!enabled||!onboardingReady?"disabled":"")+">Submit Seller application ↗</button><small>Submitting does not grant Seller access immediately. Admin approval is required.</small></div>"+
    "</form>";
  const form=$("#sellerApplicationForm");
  form.addEventListener("change",(event)=>{
    if(!["sellerCategory","sellerMotivation"].includes(event.target.name)) return;
    const maximum=event.target.name==="sellerCategory"?6:3;
    const selected=[...form.querySelectorAll("input[name='"+event.target.name+"']:checked")];
    if(selected.length>maximum) {
      event.target.checked=false;
      const message=$("#sellerApplicationMessage");
      message.textContent=maximum===6?"Choose up to six categories.":"Choose up to three reasons.";
      message.dataset.kind="error";
    } else $("#sellerApplicationMessage").textContent="";
  });
  form.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const message=$("#sellerApplicationMessage"),button=$("#submitSellerApplication");
    const categoryIds=[...form.querySelectorAll("input[name='sellerCategory']:checked")].map((input)=>input.value);
    const motivationCodes=[...form.querySelectorAll("input[name='sellerMotivation']:checked")].map((input)=>input.value);
    const payoutMethod=form.querySelector("input[name='sellerPayoutMethod']:checked")?.value||"";
    const description=$("#sellerApplicationDescription").value.trim();
    const portfolioUrl=$("#sellerApplicationPortfolio").value.trim();
    if(categoryIds.length<1||categoryIds.length>6||motivationCodes.length<1||motivationCodes.length>3) {
      message.textContent="Choose one to six categories and one to three reasons.";message.dataset.kind="error";return;
    }
    if(description.length<30||description.length>1500) {
      message.textContent="Your business description must be 30–1,500 characters.";message.dataset.kind="error";return;
    }
    if(portfolioUrl&&!/^https:\/\//i.test(portfolioUrl)) {
      message.textContent="Your portfolio link must use HTTPS.";message.dataset.kind="error";return;
    }
    if(!payoutMethod) {message.textContent="Choose a payout preference or set it up later.";message.dataset.kind="error";return;}
    button.disabled=true;message.textContent="";
    try {
      const result=await platform.marketplace.applyForSellerApplication({
        store_name:$("#sellerApplicationStore").value.trim(),
        business_description:description,
        category_ids:categoryIds,
        motivation_codes:motivationCodes,
        experience_level:$("#sellerApplicationExperience").value,
        payout_method:payoutMethod,
        portfolio_url:portfolioUrl,
        accepted_seller_policy:$("#sellerApplicationConsent").checked,
        seller_policy_version:policyVersion,
      });
      if(result.error) throw result.error;
      if(!isPanelCurrent(generation,"Selling")) return;
      message.textContent="Application submitted. Your account remains a Buyer while Admin reviews it.";

      message.dataset.kind="success";
      if(isPanelCurrent(generation,"Selling")) await renderSellerApplication();
    } catch(error) {
      message.textContent=error.message||"Your application could not be submitted.";
      message.dataset.kind="error";
    } finally {
      if(button.isConnected) button.disabled=false;
    }
  });
}
function sellerLines(id) {
  return String($("#"+id)?.value||"").split(/\r?\n/).map((line)=>line.trim()).filter(Boolean);
}
function sellerHttpUrl(value,label) {
  const raw=String(value||"").trim();
  if(!raw) return "";
  let parsed;
  try { parsed=new URL(raw); } catch { throw new Error(label+" must be a valid HTTPS URL."); }
  if(parsed.protocol!=="https:") throw new Error(label+" must use HTTPS.");
  return parsed.href;
}
async function saveSellerProductMetadata(productId) {
  const details={
    product_id:productId,
    tagline:$("#sellerTagline").value.trim(),
    highlights:sellerLines("sellerHighlights"),
    included_files:sellerLines("sellerIncludedFiles").map((line)=>{
      const match=line.match(/^(.+?)\s+[—–-]\s+(.+)$/);
      const rawPath=(match?match[1]:line).trim().replace(/\\/g,"/");
      const segments=rawPath.split("/").map(part=>part.trim()).filter(Boolean);
      return {path:segments.join("/"),name:segments.at(-1)||rawPath,detail:match?match[2].trim():""};
    }),
    requirements:sellerLines("sellerRequirements"),
    compatibility:sellerLines("sellerCompatibility"),
    languages:sellerLines("sellerLanguages"),
    license_type:$("#sellerLicense").value.trim()||"Personal use",
    version_label:$("#sellerVersion").value.trim(),
    update_policy:$("#sellerUpdatePolicy").value.trim(),
    support_policy:$("#sellerSupportPolicy").value.trim(),
  };
  const detailResult=await platform.from("product_details").insert(details);
  if(detailResult.error) throw detailResult.error;

  const cover=sellerHttpUrl($("#sellerCoverUrl").value,"Cover image URL");
  const gallery=sellerLines("sellerGalleryUrls").map((url)=>sellerHttpUrl(url,"Gallery image URL"));
  const video=sellerHttpUrl($("#sellerVideoUrl").value,"Video preview URL");
  const assets=[];
  if(cover) assets.push({product_id:productId,asset_path:cover,asset_kind:"cover",alt_text:"Product cover",sort_order:0});
  gallery.forEach((url,index)=>assets.push({product_id:productId,asset_path:url,asset_kind:"gallery",alt_text:"Product gallery image "+(index+1),sort_order:index+1}));
  if(video) assets.push({product_id:productId,asset_path:video,asset_kind:"video",alt_text:"Product video preview",sort_order:assets.length+1});
  const removeResult=await platform.from("product_assets").delete().eq("product_id",productId);
  if(removeResult.error) throw removeResult.error;
  for(const asset of assets) {
    const result=await platform.from("product_assets").insert(asset);
    if(result.error) throw result.error;
  }
}
async function loadSellerProductMetadata(productId) {
  const [detailsResult,assetsResult]=await Promise.all([
    platform.from("product_details").select("tagline,highlights_json,included_files_json,requirements_json,compatibility_json,languages_json,license_type,version_label,update_policy,support_policy")
      .eq("product_id",productId).maybeSingle(),
    platform.from("product_assets").select("asset_path,asset_kind,sort_order").eq("product_id",productId).order("sort_order",{ascending:true}),
  ]);
  if(detailsResult.error) throw detailsResult.error;
  if(assetsResult.error) throw assetsResult.error;
  const details=detailsResult.data||{};
  const parse=(value)=>{
    if(!value) return [];
    try { const result=JSON.parse(value); return Array.isArray(result)?result:[]; }
    catch { return []; }
  };
  $("#sellerTagline").value=details.tagline||"";
  $("#sellerHighlights").value=parse(details.highlights_json).join("\n");
  $("#sellerIncludedFiles").value=parse(details.included_files_json).map((file)=>{const path=file.path||file.name;return file.detail?path+" — "+file.detail:path;}).join("\n");
  $("#sellerRequirements").value=parse(details.requirements_json).join("\n");
  $("#sellerCompatibility").value=parse(details.compatibility_json).join("\n");
  $("#sellerLanguages").value=parse(details.languages_json).join("\n");
  $("#sellerLicense").value=details.license_type||"Personal use";
  $("#sellerVersion").value=details.version_label||"";
  $("#sellerUpdatePolicy").value=details.update_policy||"";
  $("#sellerSupportPolicy").value=details.support_policy||"";
  const assets=assetsResult.data||[];
  $("#sellerCoverUrl").value=assets.find((asset)=>asset.asset_kind==="cover")?.asset_path||"";
  $("#sellerGalleryUrls").value=assets.filter((asset)=>asset.asset_kind==="gallery").map((asset)=>asset.asset_path).join("\n");
  $("#sellerVideoUrl").value=assets.find((asset)=>asset.asset_kind==="video")?.asset_path||"";
}

async function renderSellerWorkspace() {
  if (role !== "seller") {
    await renderSellerApplication();
    return;
  }

  const generation=showContent("Seller Studio","Manage your creator listings and drafts.","<p class='muted'>Loading creator workspace...</p>");
  const [typesResult,categoriesResult,mappingsResult,productsResult] = await Promise.all([
    platform.from("product_types").select("id,name").eq("is_active",true).order("name"),
    platform.from("categories").select("id,name").eq("is_active",true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
    platform.from("products").select("id,title,slug,description,price,status,created_at,product_type_id,category_id")
      .eq("seller_id",user.id).order("created_at",{ascending:false}),
  ]);
  if(!isPanelCurrent(generation,"Selling")) return;
  const failure = typesResult.error || categoriesResult.error || mappingsResult.error || productsResult.error;
  if (failure) {
    activities.innerHTML = "<div class='seller-empty'><b>Seller Studio could not be loaded</b><p>"+escapeHTML(failure.message)+"</p></div>";
    return;
  }

  const types=typesResult.data||[];
  const categories=categoriesResult.data||[];
  const mappings=mappingsResult.data||[];
  sellerListings=productsResult.data||[];
  setStat(3,"Listings",String(sellerListings.length),"Creator listings");
  const statusCounts={draft:0,pending_review:0,published:0};
  sellerListings.forEach((item)=>{if(Object.hasOwn(statusCounts,item.status))statusCounts[item.status]++;});

  const typeOptions=types.map((type)=>"<option value='"+escapeHTML(type.id)+"'>"+escapeHTML(type.name)+"</option>").join("");
  const categoryOptions=categories.map((category)=>"<option value='"+escapeHTML(category.id)+"'>"+escapeHTML(category.name)+"</option>").join("");
  const statusLabel=(status)=>({
    draft:"Draft",pending_review:"Pending review",published:"Published",archived:"Archived",
  }[status]||status);

  activities.innerHTML =
    "<form id='sellerProductForm' class='seller-workspace-form'>"+
      "<div class='seller-form-heading'><div><span class='eyebrow'>SELLER STUDIO</span><h3 id='sellerFormTitle'>Create a product listing</h3><p>Complete the digital product details. New listings are saved as drafts.</p></div></div>"+
      "<div id='sellerSafetyFeedback' class='seller-safety-feedback' role='status' aria-live='polite'>Listing text is checked while you type and checked again by the server when saved.</div>"+
      "<label>Product name<input id='sellerTitle' name='title' maxlength='120' required placeholder='Example: Digital design template'></label>"+
      "<div class='seller-form-row'><label>Product type<select id='sellerType' name='type' required>"+typeOptions+"</select></label>"+
      "<label>Category<select id='sellerCategory' name='category' required>"+categoryOptions+"</select></label></div>"+
      "<label>Description<textarea id='sellerDescription' name='description' maxlength='3000' rows='3' placeholder='Describe the contents, format, and benefits'></textarea></label>"+
      "<label>Base price (IDR)<input id='sellerPrice' name='price' type='number' min='0' step='1000' required value='0'><small>The listing is stored in IDR; display currency is configurable in Account settings.</small></label>"+
      "<details class='seller-listing-template' open>"+
        "<summary>Product details for buyers <small>Complete the listing template</small></summary>"+
        "<p class='seller-listing-template-help'>Add enough information for buyers to understand the digital item before purchase. Save as a draft and preview the product page.</p>"+
        "<label>Short tagline<input id='sellerTagline' maxlength='240' placeholder='A short benefit-focused description'></label>"+
        "<div class='seller-form-row'><label>Version<input id='sellerVersion' maxlength='60' placeholder='Example: 1.0.0'></label><label>License type<input id='sellerLicense' maxlength='100' value='Personal use' placeholder='Personal / commercial use'></label></div>"+
        "<label>Key highlights<textarea id='sellerHighlights' rows='3' placeholder='One highlight per line'></textarea><small>Use clear, specific benefits. Avoid unsupported claims.</small></label>"+
        "<label>Included files<textarea id='sellerIncludedFiles' rows='3' placeholder='File name — format or size'></textarea><small>One file per line. Use folder paths with /, for example Source/Components/Button.fig — Figma, 18 MB. This is a manifest, not a download link.</small></label>"+
        "<div class='seller-form-row'><label>System requirements<textarea id='sellerRequirements' rows='3' placeholder='One requirement per line'></textarea></label><label>Compatibility<textarea id='sellerCompatibility' rows='3' placeholder='One platform or app per line'></textarea></label></div>"+
        "<label>Supported languages<textarea id='sellerLanguages' rows='2' placeholder='One language per line'></textarea></label>"+
        "<label>Update policy<textarea id='sellerUpdatePolicy' rows='2' maxlength='1000' placeholder='Explain how updates are provided'></textarea></label>"+
        "<label>Support policy<textarea id='sellerSupportPolicy' rows='2' maxlength='1000' placeholder='Explain what buyers can expect from creator support'></textarea></label>"+
        "<div class='seller-template-media'><strong>Product media</strong><p>Use secure, public HTTPS links for artwork and video previews. Direct file uploads and digital downloads will be connected later.</p>"+
          "<label>Cover image URL (HTTPS)<input id='sellerCoverUrl' type='url' maxlength='2000' placeholder='https://…'></label>"+
          "<label>Gallery image URLs<textarea id='sellerGalleryUrls' rows='3' placeholder='One HTTPS image URL per line'></textarea></label>"+
          "<label>Video preview URL (HTTPS, optional)<input id='sellerVideoUrl' type='url' maxlength='2000' placeholder='https://…'></label>"+
        "</div>"+
      "</details>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='sellerSaveButton'>Save draft</button><button type='button' class='secondary' id='sellerCancelEdit' hidden>Cancel edit</button><small>Drafts are private until approved and published. Payment and download delivery are not active yet.</small></div>"+
    "</form>"+
    "<div class='seller-list-heading'><h3>My products</h3><span>"+sellerListings.length+" listings</span></div>"+
    "<div class='seller-workspace-summary'>"+
      [["Total listings",sellerListings.length],["Drafts",statusCounts.draft],["Pending review",statusCounts.pending_review],["Published",statusCounts.published]].map(([label,count])=>"<article><small>"+label+"</small><strong>"+count+"</strong></article>").join("")+
    "</div>"+
    "<div class='seller-product-list'>"+
      (sellerListings.length?sellerListings.map((product)=>{
        const canEdit=product.status==="draft";
        const canSubmit=product.status==="draft";
        return "<article class='seller-product-row'><div><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(product.slug||"")+" · "+money(product.price)+"</small></div>"+
          "<span class='seller-status seller-status-"+escapeHTML(product.status)+"'>"+escapeHTML(statusLabel(product.status))+"</span>"+
          (canEdit?"<button type='button' class='seller-secondary-action' data-edit-product='"+escapeHTML(product.id)+"'>Edit draft</button>":"")+
          (canSubmit?"<button type='button' data-submit-product='"+escapeHTML(product.id)+"'>Submit for review</button>":"<small class='seller-no-action'>Awaiting moderation or already published</small>")+
        "</article>";
      }).join("")      :"<div class='seller-empty'><b>No products yet</b><p>Create your first listing to start your creator storefront.</p></div>")+
    "</div>";

  const typeSelect=$("#sellerType");
  const categorySelect=$("#sellerCategory");
  const syncCategories=()=>{
    const allowed=new Set(mappings.filter((item)=>item.product_type_id===typeSelect.value).map((item)=>item.category_id));
    const available=categories.filter((category)=>allowed.has(category.id));
    const previous=categorySelect.value;
    categorySelect.innerHTML=available.map((category)=>"<option value='"+escapeHTML(category.id)+"'>"+escapeHTML(category.name)+"</option>").join("")
      || "<option value=''>No category is mapped to this type</option>";
    if(available.some((category)=>category.id===previous)) categorySelect.value=previous;
  };
  typeSelect.addEventListener("change",syncCategories);
  syncCategories();
  editingProductId=null;
  $("#sellerProductForm").addEventListener("submit",submitSellerProduct);
  $("#sellerCancelEdit").addEventListener("click",resetSellerForm);
}

function resetSellerForm() {
  const form=$("#sellerProductForm");
  if(!form) return;
  form.reset();
  editingProductId=null;
  $("#sellerFormTitle").textContent="Create a product listing";
  $("#sellerSaveButton").textContent="Save draft";
  $("#sellerCancelEdit").hidden=true;
  const typeSelect=$("#sellerType");
  if(typeSelect) typeSelect.dispatchEvent(new Event("change"));
}

async function submitSellerProduct(event) {
  event.preventDefault();
  const generation=panelRenderGeneration;
  const title=$("#sellerTitle").value.trim();
  const typeId=$("#sellerType").value;
  const categoryId=$("#sellerCategory").value;
  const price=Number($("#sellerPrice").value);
  const description=$("#sellerDescription").value.trim();
  if(title.length<3||!typeId||!categoryId||!Number.isSafeInteger(price)||price<0) {
    window.alert("Complete the product name, type, category, and price correctly.");
    return;
  }
  const contentCheck=inspectMarketplaceContent({
    title,description,tagline:$("#sellerTagline")?.value||"",
    highlights:sellerLines("sellerHighlights"),included_files:sellerLines("sellerIncludedFiles"),
    requirements:sellerLines("sellerRequirements"),compatibility:sellerLines("sellerCompatibility"),
    languages:sellerLines("sellerLanguages"),update_policy:$("#sellerUpdatePolicy")?.value||"",
    support_policy:$("#sellerSupportPolicy")?.value||"",
  });
  const safetyFeedback=$("#sellerSafetyFeedback");
  if(!contentCheck.safe){if(safetyFeedback){safetyFeedback.textContent=contentCheck.findings[0].message;safetyFeedback.dataset.kind="error";}safetyFeedback?.scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(safetyFeedback){safetyFeedback.textContent="No threat pattern detected. Server-side screening still runs on save.";safetyFeedback.dataset.kind="success";}
  const payload={
    product_type_id:typeId,category_id:categoryId,title,
    slug:title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),
    description,price,currency:"IDR",
  };
  const button=$("#sellerSaveButton");
  button.disabled=true;
  try {
    let productId=editingProductId;
    if(editingProductId) {
      const result=await platform.from("products").update(payload)
        .eq("id",editingProductId).eq("seller_id",user.id).eq("status","draft");
      if(result.error) throw result.error;
    } else {
      const result=await platform.from("products").insert({...payload,seller_id:user.id,status:"draft"})
        .select("id").single();
      if(result.error) throw result.error;
      productId=result.data?.id;
    }
    if(!productId) throw new Error("The draft was saved without a product ID. Please reload your Seller Studio.");
    await saveSellerProductMetadata(productId);
    if(isPanelCurrent(generation,"Selling")) await renderSellerWorkspace();
  } catch(error) {
    window.alert(error.message||"The product draft could not be saved.");
  } finally {
    if(button.isConnected) button.disabled=false;
  }
}

activities.addEventListener("input",(event)=>{
  if(!event.target.closest("#sellerProductForm")) return;
  const feedback=$("#sellerSafetyFeedback");if(!feedback)return;
  const result=inspectMarketplaceContent({
    title:$("#sellerTitle")?.value||"",description:$("#sellerDescription")?.value||"",tagline:$("#sellerTagline")?.value||"",
    highlights:sellerLines("sellerHighlights"),included_files:sellerLines("sellerIncludedFiles"),
    requirements:sellerLines("sellerRequirements"),compatibility:sellerLines("sellerCompatibility"),
    languages:sellerLines("sellerLanguages"),update_policy:$("#sellerUpdatePolicy")?.value||"",
    support_policy:$("#sellerSupportPolicy")?.value||"",
  });
  feedback.textContent=result.safe?"No threat pattern detected. Server-side screening still runs on save.":result.findings[0].message;
  feedback.dataset.kind=result.safe?"success":"error";
});
activities.addEventListener("click",async(event)=>{
  const generation=panelRenderGeneration;
  const openTab=event.target.closest("[data-open-tab]");
  if(openTab) {
    document.querySelector('[data-tab="'+openTab.dataset.openTab+'"]')?.click();
    return;
  }
  const edit=event.target.closest("[data-edit-product]");
  if(edit) {
    const product=sellerListings.find((item)=>item.id===edit.dataset.editProduct);
    if(!product) return;
    editingProductId=product.id;
    $("#sellerTitle").value=product.title;
    $("#sellerType").value=product.product_type_id;
    $("#sellerType").dispatchEvent(new Event("change"));
    $("#sellerCategory").value=product.category_id;
    $("#sellerDescription").value=product.description||"";
    $("#sellerPrice").value=product.price;
    $("#sellerFormTitle").textContent="Edit product draft";
    $("#sellerSaveButton").textContent="Save changes";
    $("#sellerCancelEdit").hidden=false;
    try {
      await loadSellerProductMetadata(product.id);
      if(!isPanelCurrent(generation,"Selling")) return;
    } catch(error) {
      window.alert(error.message||"Some product details could not be loaded.");
    }
    $("#sellerProductForm").scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }

  const submit=event.target.closest("[data-submit-product]");
  if(!submit) return;
  submit.disabled=true;
  const result=await platform.from("products").update({status:"pending_review"})
    .eq("id",submit.dataset.submitProduct).eq("seller_id",user.id).eq("status","draft");
  submit.disabled=false;
  if(result.error) {
    window.alert(result.error.message||"The product could not be submitted.");
    return;
  }
  if(isPanelCurrent(generation,"Selling")) await renderSellerWorkspace();
});

const sellerNavButton=$("#tabSelling");
const sellerAccessPlaceholder=$("#sellerAccessPlaceholder");
if(role==="buyer") {
  sellerNavButton.querySelector("span").textContent="Become a Seller";
  sellerNavButton.title="Apply for Gicomm Seller access.";
  sellerAccessPlaceholder.hidden=true;
} else if(role==="seller") {
  sellerNavButton.querySelector("span").textContent="Seller Studio";
  sellerAccessPlaceholder.hidden=true;
} else {
  sellerNavButton.hidden=true;
  sellerNavButton.removeAttribute("role");
  sellerNavButton.removeAttribute("aria-selected");
  sellerNavButton.removeAttribute("aria-controls");
  sellerNavButton.removeAttribute("data-tab");
  sellerAccessPlaceholder.hidden=true;
}
const tabButtons=[...document.querySelectorAll('.dash-tab-list [data-tab][role="tab"]')];
const dashboardPanel=$("#dashboardPanel");
const tabList=document.querySelector(".dash-tab-list");
function syncDashboardTabOrientation() {
  if(!tabList) return;
  tabList.setAttribute("aria-orientation",window.matchMedia("(max-width: 1040px)").matches?"horizontal":"vertical");
}
syncDashboardTabOrientation();
window.addEventListener("resize",syncDashboardTabOrientation,{passive:true});
function revealSelectedTab(button) {
  if(!tabList||tabList.scrollWidth<=tabList.clientWidth)return;
  const behavior=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
  // scrollIntoView respects the browser's RTL scroll model (including negative scrollLeft).
  button.scrollIntoView({behavior,block:"nearest",inline:"nearest"});
}

document.querySelector(".dash-tab-list").addEventListener("keydown",(event)=>{
  const current=tabButtons.indexOf(document.activeElement);
  if(current<0) return;
  let next;
  if(event.key==="ArrowRight"||event.key==="ArrowDown") next=(current+1)%tabButtons.length;
  else if(event.key==="ArrowLeft"||event.key==="ArrowUp") next=(current-1+tabButtons.length)%tabButtons.length;
  else if(event.key==="Home") next=0;
  else if(event.key==="End") next=tabButtons.length-1;
  else return;
  event.preventDefault();
  tabButtons[next].focus();
  tabButtons[next].click();
});

tabButtons.forEach((button)=>{
  button.addEventListener("click",()=>{
    tabButtons.forEach((item)=>{
      item.classList.remove("active");
      item.setAttribute("aria-selected","false");
      item.tabIndex=-1;
    });
    button.classList.add("active");
    button.setAttribute("aria-selected","true");
    button.tabIndex=0;
    revealSelectedTab(button);
    dashboardPanel.setAttribute("aria-labelledby",button.id);
    dashboardPanel.setAttribute("data-active-tab",button.dataset.tab);
    const data=sections[button.dataset.tab];
    if(!data) return;
    if(button.dataset.tab==="Selling") {
      void renderSellerWorkspace();
    } else if(button.dataset.tab==="Saved") {
      void renderSavedProducts();
    } else if(button.dataset.tab==="Messages") {
      showContent(data.title,data.subtitle,data.content);
      if(!isDemoUser(user)) void loadBuyerSummary();
    } else if(button.dataset.tab==="Settings") {
      void renderAccountSettings();
    } else {
      showContent(data.title,data.subtitle,data.content);
    }
  });
});

$("#logout").addEventListener("click",async()=>{
  const button=$("#logout");
  button.disabled=true;
  try {
    await signOut();
    window.location.replace("index.html");
  } catch(error) {
    console.error("Gicomm sign-out failed:",error);
    button.disabled=false;
    window.alert(error.message||"Could not sign out.");
  }
});

tabButtons.forEach((button)=>{button.tabIndex=button.classList.contains("active")?0:-1;});
void loadBuyerSummary();
function refreshDashboardCurrency() {
  const current=document.querySelector('.dash-tab-list [data-tab][aria-selected="true"]')?.dataset.tab;
  if(current==="Saved") void renderSavedProducts();
  if(current==="Selling"&&role==="seller") void renderSellerWorkspace();
}
window.addEventListener("gicomm:currencychange",refreshDashboardCurrency);
window.addEventListener("gicomm:currencyrate",refreshDashboardCurrency);
const initialTab=new URLSearchParams(window.location.search).get("tab");
const initialTabButton=[...document.querySelectorAll(".dash-tab-list [data-tab]")].find((button)=>button.dataset.tab===initialTab)
  ||document.querySelector('[data-tab="Overview"]');
initialTabButton?.click();
