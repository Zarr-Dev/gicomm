import { getTheme, setTheme } from "../components/storage.js";
import { platform } from "../core/platform.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
initMotion();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const role = user.app_metadata?.role || "buyer";
const displayName =
  authContext.profile?.display_name ||
  user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Gicomm user";
const initials = displayName.split(/\s+/).filter(Boolean).slice(0,2)
  .map((part) => part[0].toUpperCase()).join("") || "G";

document.querySelector("#accountWelcome").textContent = ", " + displayName + ".";
document.querySelector("#dashboardAvatar").textContent = initials;
document.querySelector("#profileAvatar").textContent = initials;
document.querySelector("#profileDisplayName").textContent = displayName;
document.querySelector("#profileEmail").textContent = user.email || "";

const $ = (selector) => document.querySelector(selector);
const profileNameInput = $("#profileName");
const profileBioInput = $("#profileBio");
const profileWebsiteInput = $("#profileWebsite");
const profileSaveButton = $("#saveProfile");
const profileMessage = $("#profileMessage");

profileNameInput.value = displayName;
profileBioInput.value = authContext.profile?.bio || "";
profileWebsiteInput.value = authContext.profile?.website_url || "";

profileSaveButton.addEventListener("click", async () => {
  profileMessage.textContent = "";
  profileSaveButton.disabled = true;
  try {
    const profile = await platform.updateProfile(user.id, {
      display_name: profileNameInput.value.trim(),
      bio: profileBioInput.value.trim(),
      website_url: profileWebsiteInput.value.trim(),
    });
    document.querySelector("#accountWelcome").textContent = ", " + profile.display_name + ".";
    document.querySelector("#profileDisplayName").textContent = profile.display_name;
    const updatedInitials = profile.display_name.split(/\s+/).slice(0,2).map((part) => part[0]).join("").toUpperCase();
    document.querySelector("#dashboardAvatar").textContent = updatedInitials;
    document.querySelector("#profileAvatar").textContent = updatedInitials;
    profileMessage.textContent = "Profile saved successfully.";
    profileMessage.dataset.kind = "success";
  } catch (error) {
    profileMessage.textContent = error.message || "Profile could not be saved.";
    profileMessage.dataset.kind = "error";
  } finally {
    profileSaveButton.disabled = false;
  }
});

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
  return new Intl.NumberFormat("id-ID", {
    style:"currency",currency:"IDR",maximumFractionDigits:0,
  }).format(Number(value || 0));
}

function showContent(title, subtitle, content) {
  tabTitle.textContent = title;
  tabSubtitle.textContent = subtitle;
  activities.innerHTML = content;
}

function setStat(index, label, value, note) {
  const card = document.querySelectorAll(".stats>div")[index];
  if (!card) return;
  card.querySelector("small").textContent = label;
  card.querySelector("strong").textContent = value;
  card.querySelector("span").textContent = note;
}

setStat(0,"Library","—","No purchases yet");
setStat(1,"Saved","—","Loading wishlist");
setStat(2,"Orders","—","Not enabled yet");
setStat(3,role === "seller" ? "Listings" : "Workspace","—",role === "seller" ? "Creator products" : "Role-based access");

const sections = {
  Overview:{
    title:"Account overview",
    subtitle:"Your Gicomm identity and digital marketplace activity.",
    content:"<div><b>Gicomm account is active</b><p>Explore digital work, save favorites, or manage listings based on your account role.</p></div>",
  },
  "My Library":{
    title:"My library",
    subtitle:"The products you acquire will appear here.",
    content:"<div class='seller-empty'><b>Library is not available yet</b><p>Purchase history and download access will appear after the transaction system is complete.</p><a href='index.html#catalog'>Explore products ↗</a></div>",
  },
  Saved:{
    title:"Saved products",
    subtitle:"Digital products you want to revisit.",
    content:"<p class='muted'>Loading wishlist...</p>",
  },
  Orders:{
    title:"Orders",
    subtitle:"Checkout and payment are not enabled yet.",
    content:"<div class='seller-empty'><b>No order system yet</b><p>Gicomm does not accept or process payments at this stage.</p></div>",
  },
  Selling:{
    title:"Seller Studio",
    subtitle:"Manage digital product listings and submit them for review.",
    content:"",
  },
  Settings:{
    title:"Account settings",
    subtitle:"Your Gicomm account identity.",
    content:"<div class='seller-empty'><b>Account profile</b><p>Name: "+escapeHTML(displayName)+"</p><p>Email: "+escapeHTML(user.email || "—")+"</p><p>Role: "+escapeHTML(role)+"</p></div>",
  },
};

async function renderSavedProducts() {
  showContent("Saved products","Digital products you want to revisit.","<p class='muted'>Loading wishlist...</p>");
  const savedResult = await platform.from("saved_products")
    .select("product_id,created_at").order("created_at",{ascending:false});
  if (savedResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Wishlist could not be loaded</b><p>"+escapeHTML(savedResult.error.message)+"</p></div>";
    return;
  }
  const ids = (savedResult.data || []).map((row) => row.product_id);
  setStat(1,"Saved",String(ids.length),"Products in wishlist");
  if (!ids.length) {
    activities.innerHTML = "<div class='seller-empty'><b>Your wishlist is empty</b><p>Save products from the marketplace to find them here later.</p><a href='index.html#catalog'>Explore products ↗</a></div>";
    return;
  }
  const productsResult = await platform.from("products")
    .select("id,title,slug,description,price,currency,category_id,product_type_id")
    .in("id",ids).eq("status","published");
  if (productsResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Products could not be loaded</b><p>"+escapeHTML(productsResult.error.message)+"</p></div>";
    return;
  }
  const products = productsResult.data || [];
  const namesResult = await platform.from("categories").select("id,name");
  const categories = new Map((namesResult.data || []).map((row) => [row.id,row.name]));
  activities.innerHTML = products.length
    ? "<div class='saved-product-list'>"+products.map((product) =>
        "<a class='saved-product-row' href='product.html?id="+encodeURIComponent(product.id)+"'>"+
          "<span class='saved-product-mark'>G</span>"+
          "<span class='saved-product-copy'><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(categories.get(product.category_id) || "Digital product")+" · "+money(product.price)+"</small></span>"+
          "<span class='saved-product-open'>View ↗</span>"+
        "</a>"
      ).join("")+"</div>"
    : "<div class='seller-empty'><b>Products are no longer available</b><p>Products removed from the marketplace are not shown in a public wishlist.</p></div>";
}

async function renderSellerWorkspace() {
  if (role !== "seller") {
    showContent("Seller Studio","Creator tools are available for Seller accounts.",
      "<div class='seller-empty'><b>Start as a creator</b><p>This account is registered as a Buyer. Sign out and create a Seller account with a different email address to manage digital products.</p><button type='button' data-create-seller-account>Sign out and create a Seller account ↗</button></div>");
    return;
  }

  activities.innerHTML = "<p class='muted'>Loading creator workspace...</p>";
  const [typesResult,categoriesResult,mappingsResult,productsResult] = await Promise.all([
    platform.from("product_types").select("id,name").eq("is_active",true).order("name"),
    platform.from("categories").select("id,name").eq("is_active",true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
    platform.from("products").select("id,title,slug,description,price,status,created_at,product_type_id,category_id")
      .eq("seller_id",user.id).order("created_at",{ascending:false}),
  ]);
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

  const typeOptions=types.map((type)=>"<option value='"+escapeHTML(type.id)+"'>"+escapeHTML(type.name)+"</option>").join("");
  const categoryOptions=categories.map((category)=>"<option value='"+escapeHTML(category.id)+"'>"+escapeHTML(category.name)+"</option>").join("");
  const statusLabel=(status)=>({
    draft:"Draft",pending_review:"Menunggu review",published:"Terbit",archived:"Diarsipkan",
  }[status]||status);

  activities.innerHTML =
    "<form id='sellerProductForm' class='seller-workspace-form'>"+
      "<div class='seller-form-heading'><div><span class='eyebrow'>SELLER STUDIO</span><h3 id='sellerFormTitle'>Create a product listing</h3><p>Complete the digital product details. New listings are saved as drafts.</p></div></div>"+
      "<label>Product name<input id='sellerTitle' name='title' maxlength='120' required placeholder='Example: Digital design template'></label>"+
      "<div class='seller-form-row'><label>Product type<select id='sellerType' name='type' required>"+typeOptions+"</select></label>"+
      "<label>Category<select id='sellerCategory' name='category' required>"+categoryOptions+"</select></label></div>"+
      "<label>Description<textarea id='sellerDescription' name='description' maxlength='3000' rows='3' placeholder='Describe the contents, format, and benefits'></textarea></label>"+
      "<label>Price (IDR)<input id='sellerPrice' name='price' type='number' min='0' step='1000' required value='0'></label>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='sellerSaveButton'>Save draft</button><button type='button' class='secondary' id='sellerCancelEdit' hidden>Cancel edit</button><small>File uploads and payments are not enabled yet.</small></div>"+
    "</form>"+
    "<div class='seller-list-heading'><h3>My products</h3><span>"+sellerListings.length+" listings</span></div>"+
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
  const title=$("#sellerTitle").value.trim();
  const typeId=$("#sellerType").value;
  const categoryId=$("#sellerCategory").value;
  const price=Number($("#sellerPrice").value);
  const description=$("#sellerDescription").value.trim();
  if(title.length<3||!typeId||!categoryId||!Number.isSafeInteger(price)||price<0) {
    window.alert("Complete the product name, type, category, and price correctly.");
    return;
  }
  const payload={
    product_type_id:typeId,
    category_id:categoryId,
    title,
    slug:title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),
    description,
    price,
    currency:"IDR",
  };
  const button=$("#sellerSaveButton");
  button.disabled=true;
  try {
    let result;
    if(editingProductId) {
      result=await platform.from("products").update(payload)
        .eq("id",editingProductId).eq("seller_id",user.id).eq("status","draft");
    } else {
      result=await platform.from("products").insert({...payload,seller_id:user.id,status:"draft"})
        .select("id").single();
    }
    if(result.error) throw result.error;
    await renderSellerWorkspace();
  } catch(error) {
    window.alert(error.message||"Listing gagal disimpan.");
  } finally {
    if(button.isConnected) button.disabled=false;
  }
}

activities.addEventListener("click",async(event)=>{
  const createSeller=event.target.closest("[data-create-seller-account]");
  if(createSeller) {
    createSeller.disabled=true;
    try {
      await signOut();
      window.location.replace("login.html?mode=creator");
    } catch(error) {
      createSeller.disabled=false;
      window.alert(error.message||"Tidak dapat keluar dari akun.");
    }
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
    $("#sellerFormTitle").textContent="Edit draft produk";
    $("#sellerSaveButton").textContent="Save changes";
    $("#sellerCancelEdit").hidden=false;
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
  await renderSellerWorkspace();
});

document.querySelectorAll("[data-tab]").forEach((button)=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll("[data-tab]").forEach((item)=>item.classList.remove("active"));
    button.classList.add("active");
    const data=sections[button.dataset.tab];
    if(!data) return;
    if(button.dataset.tab==="Selling") {
      showContent(data.title,data.subtitle,"");
      void renderSellerWorkspace();
    } else if(button.dataset.tab==="Saved") {
      showContent(data.title,data.subtitle,"");
      void renderSavedProducts();
    } else {
      showContent(data.title,data.subtitle,data.content);
    }
  });
});

document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
  button.addEventListener("click",()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    setTheme(next);
    document.body.classList.toggle("dark",next==="dark");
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
    window.alert(error.message||"Tidak dapat keluar.");
  }
});

document.body.classList.toggle("dark",getTheme()==="dark");
const initialTab=new URLSearchParams(window.location.search).get("tab");
if(initialTab==="Saved"||initialTab==="Selling") {
  document.querySelector('[data-tab="'+initialTab+'"]')?.click();
}
