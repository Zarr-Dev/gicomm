import { platform } from "../core/platform.js";
import { requireAdmin, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
import { initSitePreferences } from "../components/i18n.js?v=2";
initSitePreferences();
initMotion();


const context = await requireAdmin();
if (!context) throw new Error("Admin authorization required.");
const currentUser = context.user;
const isDemoAdmin = currentUser.app_metadata?.demo_mode === true &&
  currentUser.app_metadata?.role === "admin";
const state = {
  products:[],categories:[],types:[],mappings:[],revisions:[],users:[],banners:[],applications:[],comments:[],
  editingProduct:null,editingBanner:null,platformControls:null,analytics:null,snapshots:[],audit:[],
  analyticsTimer:null,analyticsRequest:0,healthTimer:null,healthRequest:0,health:null,clientErrors:[],
};
const $ = (id) => document.getElementById(id);
const esc = (v="") => String(v).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const slugify = (v="") => String(v).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const money = (v,c="IDR") => { try { return new Intl.NumberFormat("id-ID",{style:"currency",currency:c,maximumFractionDigits:0}).format(Number(v||0)); } catch { return String(v)+" "+c; } };
let toastTimer;

$("adminEmail").textContent = currentUser.email || "Administrator";

function notify(message) {
  const node = $("adminToast");
  if (!node) return;
  node.textContent = String(message ?? "");
  node.setAttribute("aria-hidden", "false");
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    node.classList.remove("show");
    node.setAttribute("aria-hidden", "true");
  }, 3200);
}

function notice(message) {
  const node = $("adminNotice");
  node.hidden = !message;
  node.textContent = message;
}

function enableDemoAdminReadOnlyMode() {
  if (!isDemoAdmin) return;
  document.body.dataset.adminDemo = "true";
  document.querySelectorAll("form button[type='submit']").forEach((button) => {
    button.disabled = true;
    button.title = "Read-only demo: changes are not saved.";
  });
  document.addEventListener("click", (event) => {
    const writeAction = event.target.closest([
      "[data-edit-campaign-banner]", "[data-delete-campaign-banner]",
      "[data-edit-product]", "[data-product-status]", "[data-category-toggle]",
      "[data-type-toggle]", "[data-remove-mapping]", "[data-review]",
      "[data-seller-review]", "[data-demote-seller]", "[data-comment-moderation]",
    ].join(","));
    if (!writeAction) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    notify("Read-only demo administrator: this action does not change server data.");
  }, true);
}

function setAnalyticsStatus(message,kind="") {
  const node=$("analyticsStatus");
  node.dataset.kind=kind;
  $("analyticsFreshness").textContent=message;
}

function setHealthStatus(title,detail,kind="") {
  const titleNode=$("systemHealthTitle");
  const detailNode=$("systemHealthFreshness");
  if(titleNode)titleNode.textContent=title;
  if(detailNode)detailNode.textContent=detail;
  const statusNode=$("systemHealthStatus");
  if(statusNode)statusNode.dataset.kind=kind;
}

function sanitizeIncidentText(value) {
  return String(value||"")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,"[redacted-email]")
    .replace(/https?:\/\/[^\s]+/gi,"[url]")
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi,"Bearer [redacted-token]")
    .replace(/\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{8,}\b/g,"[redacted-token]")
    .replace(/\b(password|passwd|secret|authorization|cookie|api[_-]?key|access[_-]?token|refresh[_-]?token)\b(\s*[:=]\s*)[^\s,;]+/gi,"$1$2[redacted]")
    .slice(0,360);
}
function renderClientDiagnostics() {
  const incidents=state.clientErrors;
  $("adminDiagnosticsCount").textContent=incidents.length
    ?incidents.length+" frontend incident(s) captured in this Admin session."
    :"No frontend incidents recorded in this session.";
  $("adminDiagnosticsList").innerHTML=incidents.length?incidents.map((item)=>
    '<article class="admin-diagnostic-item"><div><strong>'+esc(item.type)+'</strong><time>'+esc(new Date(item.at).toLocaleString("id-ID"))+'</time></div>'+
    '<p>'+esc(item.message)+'</p><small>'+esc(item.source||"Admin page")+(item.line?":"+fmtInteger(item.line):"")+'</small></article>'
  ).join(""):'<p class="admin-health-empty">No browser errors have been captured.</p>';
}
function recordClientIncident(type,message,source="",line=0) {
  const safeMessage=sanitizeIncidentText(message)||"An unhandled browser error occurred.";
  const safeSource=(()=>{try{return new URL(source,window.location.origin).pathname;}catch{return "Admin page";}})();
  const duplicate=state.clientErrors.find((item)=>item.type===type&&item.message===safeMessage&&item.source===safeSource&&Date.now()-Date.parse(item.at)<60000);
  if(duplicate)return;
  state.clientErrors.unshift({type,message:safeMessage,source:safeSource,line:Number(line)||0,at:new Date().toISOString()});
  state.clientErrors=state.clientErrors.slice(0,30);
  renderClientDiagnostics();
}
window.addEventListener("error",(event)=>{
  recordClientIncident("JavaScript error",event.message||event.error?.name||"A script error occurred.",event.filename||"",event.lineno||0);
});
window.addEventListener("unhandledrejection",(event)=>{
  const reason=event.reason;
  const message=reason instanceof Error?reason.name+": "+reason.message:typeof reason==="string"?reason:"An unhandled promise rejection occurred.";
  recordClientIncident("Unhandled promise rejection",message);
});
$("clearAdminDiagnostics").addEventListener("click",()=>{
  state.clientErrors=[];
  renderClientDiagnostics();
});
$("copyAdminDiagnostics").addEventListener("click",async()=>{
  const report={generatedAt:new Date().toISOString(),scope:"This Admin browser tab only",incidents:state.clientErrors};
  try {
    if(!navigator.clipboard?.writeText)throw new Error("Clipboard access is unavailable in this browser.");
    await navigator.clipboard.writeText(JSON.stringify(report,null,2));
    notify("Admin diagnostic report copied. Review it before sharing.");
  } catch(error) {
    notify(error.message||"Could not copy the diagnostic report.");
  }
});
renderClientDiagnostics();

function stopHealthPolling() {
  if(state.healthTimer)window.clearInterval(state.healthTimer);
  state.healthTimer=null;
}
function renderSystemHealth(data) {
  state.health=data;
  const status=data.status==="healthy"?"healthy":"degraded";
  const checks=Array.isArray(data.checks)?data.checks:[];
  const summary=data.summary||{};
  const generated= data.generatedAt ? new Date(data.generatedAt) : new Date();
  const timestamp=Number.isNaN(generated.getTime())?"Time unavailable":generated.toLocaleString("id-ID");
  setHealthStatus(
    status==="healthy"?"Backend checks completed":"Backend checks found critical issues",
    "Server report · "+timestamp+" · "+(data.production?"Production runtime":"Non-production runtime"),
    status
  );
  $("systemHealthSummary").innerHTML=[
    ["Checks",fmtInteger(summary.total)],
    ["Passed",fmtInteger(summary.passed)],
    ["Notes",fmtInteger(summary.warnings)],
    ["Failed",fmtInteger(summary.failed)],
  ].map(([label,value])=>'<article><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></article>').join("");
  $("systemHealthChecks").innerHTML=checks.map((check)=>{
    const kind=["ok","warn","info","fail"].includes(check.status)?check.status:"info";
    const label={ok:"Passed",warn:"Warning",info:"Informational",fail:"Failed"}[kind];
    return '<article class="admin-health-check" data-kind="'+kind+'">'+
      '<div class="admin-health-check-heading"><strong>'+esc(check.label)+'</strong><span class="admin-health-badge">'+label+'</span></div>'+
      '<p>'+esc(check.detail)+'</p>'+
      '<small>'+esc(check.group||"System")+' · '+(check.critical?"Critical check":"Non-critical check")+' · '+fmtInteger(check.durationMs)+' ms</small>'+
    '</article>';
  }).join("")||'<p class="admin-health-empty">The server returned no checks.</p>';
  const overviewTitle=$("overviewHealthTitle");
  const overviewSummary=$("overviewHealthSummary");
  const overviewState=$("overviewHealthState");
  if(overviewTitle)overviewTitle.textContent=status==="healthy"?"Backend checks completed":"Backend requires attention";
  if(overviewSummary)overviewSummary.textContent=fmtInteger(summary.passed)+" checks passed, "+fmtInteger(summary.warnings)+" informational or warning items, and "+fmtInteger(summary.failed)+" critical failures. Last verified: "+timestamp+".";
  if(overviewState) {
    overviewState.dataset.kind=status;
    overviewState.textContent=status==="healthy"?"Server report received · "+fmtInteger(summary.total)+" checks":"Critical server checks need attention";
  }
}
function renderHealthUnavailable(error) {
  const message=String(error?.message||"The backend health endpoint could not be reached.");
  state.health=null;
  setHealthStatus(isDemoAdmin?"Not available in Demo Admin":"Health report unavailable",message,"error");
  $("systemHealthSummary").innerHTML="";
  $("systemHealthChecks").innerHTML='<p class="admin-health-empty">No server health data is available. Check the backend connection and try again. No status is inferred from the frontend.</p>';
  if($("overviewHealthTitle"))$("overviewHealthTitle").textContent="System health not verified";
  if($("overviewHealthSummary"))$("overviewHealthSummary").textContent=isDemoAdmin
    ?"Demo Admin is read-only and cannot inspect the real backend."
    :"The frontend could not obtain a server health report. Backend status is unknown, not healthy.";
  if($("overviewHealthState")) {
    $("overviewHealthState").dataset.kind="error";
    $("overviewHealthState").textContent="Not verified · "+message;
  }
}
async function loadSystemHealth() {
  const request=++state.healthRequest;
  setHealthStatus("Running read-only checks…","Contacting the authenticated Gicomm health endpoint.","");
  try {
    const result=await platform.functions.invoke("gicomm-admin",{body:{action:"get_system_health"}});
    if(request!==state.healthRequest)return;
    if(result.error)throw result.error;
    if(!result.data||!Array.isArray(result.data.checks))throw new Error("The health response did not contain a valid check list.");
    renderSystemHealth(result.data);
  } catch(error) {
    if(request!==state.healthRequest)return;
    renderHealthUnavailable(error);
  }
}
$("refreshSystemHealth").addEventListener("click",()=>void loadSystemHealth());

function fmtInteger(value) {
  return new Intl.NumberFormat("id-ID",{maximumFractionDigits:0}).format(Number(value)||0);
}
function stopAnalyticsPolling() {
  if(state.analyticsTimer) window.clearInterval(state.analyticsTimer);
  state.analyticsTimer=null;
}
function renderAnalytics(data) {
  state.analytics=data;
  const set=(id,value)=>{const node=$(id);if(node)node.textContent=fmtInteger(value);};
  set("analyticsUsers",data.users?.total);
  set("analyticsPublished",data.products?.published);
  set("analyticsSaves",data.wishlist?.totalSaves);
  set("analyticsMessages",data.messaging?.messages);
  set("analyticsConversations",data.messaging?.activeConversations7d);
  set("analyticsPending",(data.products?.pendingReview||0)+(data.moderation?.pendingProductRevisions||0));
  set("analyticsApplications",data.applications?.pending);
  set("analyticsActiveUsers",data.users?.active24h);
  $("analyticsUsersMeta").textContent=fmtInteger(data.users?.newInRange)+" new in period";
  $("analyticsProductsMeta").textContent=fmtInteger(data.products?.newInRange)+" new listings";
  $("analyticsSavesMeta").textContent=fmtInteger(data.wishlist?.newInRange)+" new saves";
  $("analyticsMessagesMeta").textContent=fmtInteger(data.messaging?.messagesInRange)+" in period";
  $("analyticsPendingMeta").textContent=fmtInteger(data.moderation?.pendingProductRevisions)+" revision(s) awaiting review";
  $("analyticsApplicationsMeta").textContent=fmtInteger(data.applications?.approved)+" approved · "+fmtInteger(data.applications?.rejected)+" rejected";
  $("analyticsPayments").textContent=data.commerce?.paymentsEnabled?"Enabled":"Not enabled";
  $("analyticsOrders").textContent=data.commerce?.ordersAvailable?"Available":"Not available";
  $("analyticsRevenue").textContent=data.commerce?.revenueAvailable?"Available":"Not available";
  const series=[
    ["Users",data.trends?.users||[]],
    ["Products",data.trends?.products||[]],
    ["Wishlist saves",data.trends?.saves||[]],
    ["Messages",data.trends?.messages||[]],
  ];
  $("analyticsTrend").innerHTML=series.map(([label,points])=>{
    const visible=points.slice(-14);
    const maximum=Math.max(1,...visible.map((point)=>Number(point.count)||0));
    return '<section class="admin-trend-group"><div class="admin-trend-group-title"><strong>'+esc(label)+'</strong><small>'+fmtInteger(visible.reduce((sum,point)=>sum+(Number(point.count)||0),0))+' total</small></div>'+
      '<div class="admin-trend-spark" role="img" aria-label="'+esc(label)+' daily activity">'+visible.map((point)=>
        '<span style="--trend-height:'+Math.max(3,Math.round((Number(point.count)||0)/maximum*100))+'%" title="'+esc(point.date)+': '+fmtInteger(point.count)+'"></span>'
      ).join("")+'</div>'+
      '<div class="admin-trend-axis"><span>'+esc(visible[0]?.date||"")+'</span><span>'+esc(visible[visible.length-1]?.date||"")+'</span></div></section>';
  }).join("");
}
async function loadAnalytics() {
  const request=++state.analyticsRequest;
  const range=Number($("analyticsRange").value||30);
  setAnalyticsStatus(isDemoAdmin?"DEMO SAMPLE DATA · Not live":"Updating from the Gicomm database…");
  try {
    const result=await platform.functions.invoke("gicomm-admin",{body:{action:"get_admin_analytics",range_days:range}});
    if(request!==state.analyticsRequest)return;
    if(result.error)throw result.error;
    if(!result.data)throw new Error("Analytics response was empty.");
    renderAnalytics(result.data);
    const timestamp=new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"medium"}).format(new Date(result.data.generatedAt||Date.now()));
    setAnalyticsStatus(isDemoAdmin?"DEMO SAMPLE DATA · Example figures only · "+timestamp:"Live database refresh · "+timestamp);
    await loadAnalyticsSnapshots();
  } catch(error) {
    if(request!==state.analyticsRequest)return;
    setAnalyticsStatus("Analytics unavailable · "+(error.message||"Try again"),"error");
  }
}
function renderAnalyticsSnapshots() {
  const rows=$("analyticsSnapshotRows");
  rows.innerHTML=state.snapshots.length?state.snapshots.map((snapshot)=>
    '<tr><td><strong>'+esc(snapshot.label)+'</strong><small>'+esc(snapshot.id)+'</small></td>'+
    '<td>'+fmtInteger(snapshot.range_days)+' days</td>'+
    '<td>'+esc(new Date(snapshot.created_at).toLocaleString("id-ID"))+'</td>'+
    '<td>'+esc(snapshot.created_by===currentUser.id?"You":snapshot.created_by||"Admin")+'</td>'+
    '<td><button type="button" data-analytics-snapshot="'+esc(snapshot.id)+'">View fixed record</button></td></tr>'
  ).join(""):'<tr><td colspan="5">No saved snapshots yet. Capture one to keep a fixed record.</td></tr>';
}
async function loadAnalyticsSnapshots() {
  const result=await platform.functions.invoke("gicomm-admin",{body:{action:"list_analytics_snapshots"}});
  if(result.error) {
    $("analyticsSnapshotRows").innerHTML='<tr><td colspan="5">'+esc(result.error.message)+'</td></tr>';
    return;
  }
  state.snapshots=result.data?.snapshots||[];
  renderAnalyticsSnapshots();
}
$("refreshAnalytics").addEventListener("click",()=>void loadAnalytics());
$("analyticsRange").addEventListener("change",()=>void loadAnalytics());
$("analyticsSnapshotForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const label=$("analyticsSnapshotLabel").value.trim();
  const button=$("saveAnalyticsSnapshot");
  if(!label){$("analyticsSnapshotStatus").textContent="Enter a snapshot name.";return;}
  button.disabled=true;
  $("analyticsSnapshotStatus").textContent="Capturing current database metrics…";
  try {
    const result=await platform.functions.invoke("gicomm-admin",{body:{
      action:"save_analytics_snapshot",label,range_days:Number($("analyticsRange").value||30)
    }});
    if(result.error)throw result.error;
    $("analyticsSnapshotLabel").value="";
    $("analyticsSnapshotStatus").textContent="Fixed analytics snapshot saved.";
    await loadAnalyticsSnapshots();
  } catch(error) {
    $("analyticsSnapshotStatus").textContent=error.message||"Snapshot could not be saved.";
  } finally {button.disabled=false;}
});
$("analyticsSnapshotRows").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-analytics-snapshot]");
  if(!button)return;
  const item=state.snapshots.find((snapshot)=>snapshot.id===button.dataset.analyticsSnapshot);
  if(!item)return;
  $("analyticsSnapshotDetail").hidden=false;
  $("analyticsSnapshotDetail").textContent=JSON.stringify({
    label:item.label,range_days:item.range_days,created_at:item.created_at,snapshot:item.snapshot
  },null,2);
});
async function loadPlatformControls() {
  $("platformControlsStatus").textContent="Loading saved storefront settings…";
  const result=await platform.functions.invoke("gicomm-admin",{body:{action:"get_platform_controls"}});
  if(result.error) {
    $("platformControlsStatus").textContent=result.error.message;
    return;
  }
  const controls=result.data;
  state.platformControls=controls;
  const idMap={home:"Home",categories:"Categories",catalog:"Catalog",creator:"Creator",faq:"Faq"};
  controls.layout.sections.forEach((section)=>{
    const key=idMap[section.id];
    $("layout"+key+"Enabled").checked=Boolean(section.enabled);
    $("layout"+key+"Order").value=String(section.order);
  });
  $("rankingMode").value=controls.ranking.mode;
  $("rankingFreshnessDays").value=controls.ranking.freshnessDays;
  $("rankingRecencyWeight").value=controls.ranking.recencyWeight;
  $("rankingPopularityWeight").value=controls.ranking.popularityWeight;
  $("catalogProductsPerPage").value=String(controls.catalog.productsPerPage);
  $("catalogDefaultSort").value=controls.catalog.defaultSort||"recommended";
  $("catalogShowDemoWhenEmpty").checked=Boolean(controls.catalog.showDemoWhenEmpty);
  $("platformControlsStatus").textContent="Saved settings loaded from the server.";
}
$("platformControlsForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("savePlatformControls");
  const status=$("platformControlsStatus");
  const idMap={home:"Home",categories:"Categories",catalog:"Catalog",creator:"Creator",faq:"Faq"};
  const sections=Object.entries(idMap).map(([id,key])=>({
    id,enabled:$("layout"+key+"Enabled").checked,order:Number($("layout"+key+"Order").value)
  }));
  const recencyWeight=Number($("rankingRecencyWeight").value);
  const popularityWeight=Number($("rankingPopularityWeight").value);
  if(recencyWeight+popularityWeight!==100) {
    status.textContent="Recency and popularity weights must total 100%.";
    return;
  }
  const sectionOrders=sections.map((section)=>section.order);
  if(new Set(sectionOrders).size!==sections.length||sectionOrders.some((order)=>!Number.isInteger(order)||order<0||order>4)) {
    status.textContent="Each storefront section must have a unique position from 0 to 4.";
    return;
  }
  const controls={
    layout:{sections},
    ranking:{
      mode:$("rankingMode").value,
      recencyWeight,popularityWeight,
      freshnessDays:Number($("rankingFreshnessDays").value)
    },
    catalog:{
      productsPerPage:Number($("catalogProductsPerPage").value),
      defaultSort:$("catalogDefaultSort").value,
      showDemoWhenEmpty:$("catalogShowDemoWhenEmpty").checked
    }
  };
  button.disabled=true;status.textContent="Validating and saving platform controls…";
  try {
    const result=await platform.functions.invoke("gicomm-admin",{body:{action:"update_platform_controls",controls}});
    if(result.error)throw result.error;
    state.platformControls=result.data;
    status.textContent="Storefront layout, ranking, and catalog settings saved. The storefront will use them on its next config refresh.";
  } catch(error) {
    status.textContent=error.message||"Platform controls could not be saved.";
  } finally {button.disabled=false;}
});
async function loadAdminAudit() {
  $("adminAuditRows").innerHTML='<tr><td colspan="5">Loading audit activity…</td></tr>';
  const result=await platform.functions.invoke("gicomm-admin",{body:{action:"list_admin_audit"}});
  if(result.error) {
    $("adminAuditRows").innerHTML='<tr><td colspan="5">'+esc(result.error.message)+'</td></tr>';
    return;
  }
  state.audit=result.data?.entries||[];
  $("adminAuditRows").innerHTML=state.audit.length?state.audit.map((entry)=>
    '<tr><td>'+esc(new Date(entry.created_at).toLocaleString("id-ID"))+'</td>'+
    '<td>'+esc(entry.actor_email||entry.actor_id)+'</td>'+
    '<td><strong>'+esc(entry.action)+'</strong></td>'+
    '<td>'+esc(entry.target_type)+(entry.target_id?" · "+esc(entry.target_id):"")+'</td>'+
    '<td>'+esc(JSON.stringify(entry.detail||{}).slice(0,360))+'</td></tr>'
  ).join(""):'<tr><td colspan="5">No administrator actions recorded yet.</td></tr>';
}
$("refreshAdminAudit").addEventListener("click",()=>void loadAdminAudit());
window.addEventListener("beforeunload",()=>{stopAnalyticsPolling();stopHealthPolling();});
void loadSystemHealth();

function setPanel(name) {
  if(name!=="analytics")stopAnalyticsPolling();
  if(name!=="health")stopHealthPolling();
  document.querySelectorAll(".admin-nav-item").forEach((button) => button.classList.toggle("active",button.dataset.panel===name));
  document.querySelectorAll(".admin-panel").forEach((panel) => panel.classList.toggle("active",panel.id==="panel-"+name));
  const labels = {
    overview:["Overview","Monitor the catalog and manage marketplace operations."],
    banners:["Banners & campaigns","Manage general and commercial banners on the storefront."],
    products:["Products","Create, edit, publish, and archive digital products."],
    categories:["Categories","Manage the groups shown in the marketplace."],
    types:["Product types","Manage digital product types and their category mappings."],
    reviews:["Revision review","Review product changes submitted by Sellers."],
    comments:["Product comments","Review community comments before they appear publicly."],
    applications:["Seller applications","Review Buyer applications and approve eligible Seller access."],
    settings:["Marketplace settings","Manage account registration, Seller applications, and policy drafts."],
    users:["Users & roles","Manage user roles and administrative access."],
    analytics:["Growth analytics","Monitor platform activity and save fixed metric snapshots."],
    layout:["Storefront & ranking","Control actual marketplace layout, catalog size, and recommendation weights."],
    audit:["Admin activity","Review the latest server-recorded administrator actions."],
    health:["System health","Read-only server diagnostics and feature readiness. Refreshes every 30 seconds while this panel is open."],
  };
  $("adminPageTitle").textContent = labels[name][0];
  $("adminPageSubtitle").textContent = labels[name][1];
  if(name==="users") loadUsers();
  if(name==="reviews") loadReviews();
  if(name==="comments") loadProductComments();
  if(name==="applications") loadSellerApplications();
  if(name==="settings") loadMarketplaceSettings();
  if(name==="banners") loadCampaignBanners();
  if(name==="analytics") {
    void loadAnalytics();
    if(!isDemoAdmin&&!state.analyticsTimer) state.analyticsTimer=window.setInterval(()=>void loadAnalytics(),30000);
  }
  if(name==="layout") void loadPlatformControls();
  if(name==="audit") void loadAdminAudit();
  if(name==="health") {
    void loadSystemHealth();
    if(!isDemoAdmin&&!state.healthTimer)state.healthTimer=window.setInterval(()=>void loadSystemHealth(),30000);
  }
}
document.querySelectorAll("[data-panel]").forEach((button) => button.addEventListener("click",() => setPanel(button.dataset.panel)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click",() => setPanel(button.dataset.go)));

async function loadProducts() {
  const {data,error}=await platform.from("products").select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at,updated_at").order("created_at",{ascending:false});
  if(error) throw error;
  state.products=data||[];
  renderProducts();
}
async function loadTaxonomy() {
  const [cats,types,maps]=await Promise.all([
    platform.from("categories").select("id,name,slug,description,is_active,created_at").order("name"),
    platform.from("product_types").select("id,name,slug,description,is_active,created_at").order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id").order("product_type_id"),
  ]);
  if(cats.error) throw cats.error;
  if(types.error) throw types.error;
  if(maps.error) throw maps.error;
  state.categories=cats.data||[];
  state.types=types.data||[];
  state.mappings=maps.data||[];
  renderTaxonomy();
}
async function loadOverview() {
  const [products,published,pending,categories]=await Promise.all([
    platform.from("products").select("id",{count:"exact",head:true}),
    platform.from("products").select("id",{count:"exact",head:true}).eq("status","published"),
    platform.from("products").select("id",{count:"exact",head:true}).eq("status","pending_review"),
    platform.from("categories").select("id",{count:"exact",head:true}).eq("is_active",true),
  ]);
  $("statProducts").textContent=products.count??"—";
  $("statPublished").textContent=published.count??"—";
  $("statPending").textContent=pending.count??"—";
  $("statCategories").textContent=categories.count??"—";
}


function campaignBannerTemplate(type) {
  return type==="commercial"?"/campaign-templates/commercial.svg":"/campaign-templates/general.svg";
}

function renderCampaignBanners() {
  const rows=$("campaignBannerRows");
  rows.innerHTML=state.banners.length?state.banners.map((banner)=>{
    const type=banner.type==="commercial"?"Commercial":"General";
    const status=banner.is_active?"Active":"Inactive";
    return '<article class="admin-campaign-banner-card">'+
      '<div class="admin-campaign-banner-image"><img src="'+esc(banner.image_url)+'" alt="'+esc(banner.alt_text||"Banner Gicomm")+'"></div>'+
      '<div class="admin-campaign-banner-meta">'+
        '<span class="admin-campaign-banner-type">'+type+'</span>'+
        '<strong>'+esc(banner.alt_text||"Banner tanpa deskripsi")+'</strong>'+
        '<small>'+status+' · Urutan '+Number(banner.sort_order||0)+'</small>'+
        (banner.target_href?'<small>Destination: '+esc(banner.target_href)+'</small>':'<small>No click destination</small>')+
      '</div>'+
      '<div class="admin-campaign-banner-actions"><button type="button" data-edit-campaign-banner="'+esc(banner.id)+'">Edit</button><button type="button" data-delete-campaign-banner="'+esc(banner.id)+'">Delete</button></div>'+
    '</article>';
  }).join(""):'<div class="admin-empty-state"><strong>No banners yet</strong><p>Add a general or commercial banner to fill a campaign slot on the storefront.</p></div>';
}

async function loadCampaignBanners() {
  $("campaignBannerRows").innerHTML="<p>Loading banners…</p>";
  const {data,error}=await platform.from("campaign_banners")
    .select("id,type,image_url,alt_text,target_href,is_active,sort_order,created_at,updated_at")
    .order("sort_order",{ascending:true});
  if(error) {
    $("campaignBannerRows").innerHTML='<div class="admin-empty-state"><strong>Banners could not be loaded</strong><p>'+esc(error.message)+'</p></div>';
    notify(error.message);
    return;
  }
  state.banners=data||[];
  renderCampaignBanners();
}

function openCampaignBannerForm(banner=null) {
  state.editingBanner=banner;
  $("campaignBannerForm").hidden=false;
  $("campaignBannerFormTitle").textContent=banner?"Edit banner":"Banner baru";
  $("campaignBannerId").value=banner?.id||"";
  $("campaignBannerType").value=banner?.type||"general";
  $("campaignBannerAlt").value=banner?.alt_text||"";
  $("campaignBannerTarget").value=banner?.target_href||"";
  $("campaignBannerOrder").value=banner?.sort_order??state.banners.length*10;
  $("campaignBannerActive").checked=banner?Boolean(banner.is_active):true;
  $("campaignBannerImage").value="";
  $("campaignBannerPreview").src=banner?.image_url||campaignBannerTemplate($("campaignBannerType").value);
  $("campaignBannerPreview").alt=banner?.alt_text||"Plain banner preview";
  $("campaignBannerForm").scrollIntoView({behavior:"smooth",block:"start"});
}
function closeCampaignBannerForm() {
  $("campaignBannerForm").hidden=true;
  $("campaignBannerForm").reset();
  $("campaignBannerImage").value="";
  $("campaignBannerPreview").src=campaignBannerTemplate("general");
  if(bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
  bannerPreviewUrl=null;
  state.editingBanner=null;
}
$("newCampaignBanner").addEventListener("click",()=>openCampaignBannerForm());
$("cancelCampaignBanner").addEventListener("click",closeCampaignBannerForm);
$("campaignBannerType").addEventListener("change",()=>{
  if(!state.editingBanner||!$("campaignBannerImage").files[0]) {
    $("campaignBannerPreview").src=campaignBannerTemplate($("campaignBannerType").value);
  }
});
let bannerPreviewUrl=null;
$("campaignBannerImage").addEventListener("change",()=>{
  const file=$("campaignBannerImage").files[0];
  if(bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
  bannerPreviewUrl=null;
  if(!file) {
    $("campaignBannerPreview").src=state.editingBanner?.image_url||campaignBannerTemplate($("campaignBannerType").value);
    return;
  }
  if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>8*1024*1024) {
    notify("Choose a JPG, PNG, WebP, or AVIF file up to 8 MB.");
    $("campaignBannerImage").value="";
    return;
  }
  bannerPreviewUrl=URL.createObjectURL(file);
  $("campaignBannerPreview").src=bannerPreviewUrl;
});

$("campaignBannerForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("saveCampaignBanner");
  const file=$("campaignBannerImage").files[0];
  const current=state.editingBanner;
  const type=$("campaignBannerType").value;
  const payload={
    type,
    image_url:current?.image_url||campaignBannerTemplate(type),
    alt_text:$("campaignBannerAlt").value.trim(),
    target_href:$("campaignBannerTarget").value.trim(),
    sort_order:Number($("campaignBannerOrder").value),
    is_active:$("campaignBannerActive").checked
  };
  if(!payload.alt_text||payload.alt_text.length<3) {notify("Enter banner alt text.");return;}
  if(!Number.isInteger(payload.sort_order)||payload.sort_order<0||payload.sort_order>9999) {notify("Banner order is invalid.");return;}
  button.disabled=true;button.textContent="Saving…";
  try {
    let id=current?.id||"";
    if(id) {
      if(file) {
        const upload=await platform.campaignBanners.upload(id,file);
        if(upload.error) throw upload.error;
        payload.image_url=upload.data.image_url;
      }
      const result=await platform.from("campaign_banners").update(payload).eq("id",id);
      if(result.error) throw result.error;
    } else {
      const result=await platform.from("campaign_banners").insert(payload).select("id").single();
      if(result.error) throw result.error;
      id=result.data.id;
      if(file) {
        const upload=await platform.campaignBanners.upload(id,file);
        if(upload.error) throw upload.error;
      }
    }
    closeCampaignBannerForm();
    await loadCampaignBanners();
    notify("Banner saved.");
  } catch(error) {
    notify(error.message||"Banner could not be saved.");
  } finally {
    button.disabled=false;button.textContent="Save banner";
  }
});
$("campaignBannerRows").addEventListener("click",async(event)=>{
  const edit=event.target.closest("[data-edit-campaign-banner]");
  const remove=event.target.closest("[data-delete-campaign-banner]");
  if(edit) {
    const banner=state.banners.find((item)=>item.id===edit.dataset.editCampaignBanner);
    if(banner) openCampaignBannerForm(banner);
    return;
  }
  if(remove) {
    const banner=state.banners.find((item)=>item.id===remove.dataset.deleteCampaignBanner);
    if(!banner||!window.confirm("Permanently delete this "+(banner.type==="general"?"General":"Commercial")+" banner?")) return;
    remove.disabled=true;
    const result=await platform.from("campaign_banners").delete().eq("id",banner.id);
    if(result.error) {notify(result.error.message);remove.disabled=false;return;}
    if(state.editingBanner?.id===banner.id) closeCampaignBannerForm();
    await loadCampaignBanners();
    notify("Banner deleted.");
  }
});
$("refreshCampaignBanners").addEventListener("click",loadCampaignBanners);

function statusBadge(status) {
  return '<span class="admin-status '+esc(status)+'">'+esc(status.replaceAll("_"," "))+'</span>';
}

function renderProducts() {
  const filter=($("productFilter").value||"").trim().toLowerCase();
  const categories=new Map(state.categories.map((c)=>[c.id,c.name]));
  const types=new Map(state.types.map((t)=>[t.id,t.name]));
  const items=state.products.filter((p)=>(p.title+" "+p.slug).toLowerCase().includes(filter));
  $("productRows").innerHTML=items.length?items.map((p)=>
    '<tr><td><strong>'+esc(p.title)+'</strong><small>'+esc(types.get(p.product_type_id)||"Jenis tidak diketahui")+' · '+esc(p.slug)+'</small></td>'+
    '<td>'+esc(categories.get(p.category_id)||"—")+'</td><td>'+money(p.price,p.currency)+'</td><td>'+statusBadge(p.status)+'</td>'+
    '<td><button data-edit-product="'+p.id+'">Edit</button>'+
    (p.status==="published"?'<button data-product-status="'+p.id+'" data-next-status="archived">Arsipkan</button>':
    p.status==="archived"?'<button data-product-status="'+p.id+'" data-next-status="draft">Pulihkan</button>':
    p.status==="pending_review"?'<small>Awaiting review</small>':
    '<button data-product-status="'+p.id+'" data-next-status="published">Publish</button>')+
    '</td></tr>'
  ).join(""):'<tr><td colspan="5">No products yet. Add the first product to start building the catalog.</td></tr>';
}

function renderTaxonomy() {
  const activeTypes=state.types.filter((t)=>t.is_active);
  const activeCats=state.categories.filter((c)=>c.is_active);
  $("productType").innerHTML=activeTypes.map((t)=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("");
  $("mappingType").innerHTML=activeTypes.map((t)=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("");
  $("mappingCategory").innerHTML=activeCats.map((c)=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join("");
  updateProductCategories();
  const typeNames=new Map(state.types.map((t)=>[t.id,t.name]));
  const catNames=new Map(state.categories.map((c)=>[c.id,c.name]));
  $("categoryRows").innerHTML=state.categories.map((c)=>
    '<tr><td><strong>'+esc(c.name)+'</strong><small>'+esc(c.description)+'</small></td><td>'+esc(c.slug)+'</td><td>'+statusBadge(c.is_active?"active":"inactive")+'</td><td><button data-category-toggle="'+c.id+'" data-active="'+c.is_active+'">'+(c.is_active?"Nonaktifkan":"Aktifkan")+'</button></td></tr>'
  ).join("")||'<tr><td colspan="4">No categories yet.</td></tr>';
  $("typeRows").innerHTML=state.types.map((t)=>
    '<tr><td><strong>'+esc(t.name)+'</strong><small>'+esc(t.description)+'</small></td><td>'+esc(t.slug)+'</td><td>'+statusBadge(t.is_active?"active":"inactive")+'</td><td><button data-type-toggle="'+t.id+'" data-active="'+t.is_active+'">'+(t.is_active?"Nonaktifkan":"Aktifkan")+'</button></td></tr>'
  ).join("")||'<tr><td colspan="4">No product types yet.</td></tr>';
  $("mappingRows").innerHTML=state.mappings.map((m)=>
    '<tr><td>'+esc(typeNames.get(m.product_type_id)||"—")+'</td><td>'+esc(catNames.get(m.category_id)||"—")+'</td><td><button data-remove-mapping="'+m.product_type_id+'" data-category-id="'+m.category_id+'">Remove mapping</button></td></tr>'
  ).join("")||'<tr><td colspan="3">No mappings yet.</td></tr>';
}

function updateProductCategories() {
  const typeId=$("productType").value;
  const allowed=new Set(state.mappings.filter((m)=>m.product_type_id===typeId).map((m)=>m.category_id));
  const cats=state.categories.filter((c)=>c.is_active&&allowed.has(c.id));
  const current=$("productCategory").value;
  $("productCategory").innerHTML=cats.map((c)=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join("");
  if(cats.some((c)=>c.id===current)) $("productCategory").value=current;
  if(!cats.length) $("productCategory").innerHTML='<option value="">Hubungkan jenis dan kategori terlebih dahulu</option>';
}
$("productType").addEventListener("change",updateProductCategories);

function openProductForm(product=null) {
  state.editingProduct=product;
  $("productForm").hidden=false;
  $("productFormTitle").textContent=product?"Edit product":"Add product";
  $("productId").value=product?.id||"";
  $("productSlug").dataset.edited = "";
  $("productTitle").value=product?.title||"";
  $("productSlug").value=product?.slug||"";
  $("productDescription").value=product?.description||"";
  $("productPrice").value=product?.price??0;
  $("productStatus").value=product?.status||"draft";
  if(product){
    $("productType").value=product.product_type_id;
    updateProductCategories();
    $("productCategory").value=product.category_id;
  }else{
    updateProductCategories();
  }
  $("productCover").value="";
  $("productFile").value="";
  $("productForm").scrollIntoView({behavior:"smooth",block:"start"});
}
$("newProduct").addEventListener("click",()=>openProductForm());
$("cancelProduct").addEventListener("click",()=>{$("productForm").hidden=true;state.editingProduct=null;});

function safeFileName(name) {
  return name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-180)||"digital-file";
}

async function replaceCover(product,file) {
  if(!file) return;
  const allowed=["image/jpeg","image/png","image/webp","image/avif"];
  if(!allowed.includes(file.type)||file.size>10*1024*1024) throw new Error("Sampul harus JPG, PNG, WebP, atau AVIF dan maksimal 10 MB.");
  const path=product.seller_id+"/"+product.id+"/"+crypto.randomUUID()+"-"+safeFileName(file.name);
  const upload=await platform.storage.from("product-assets").upload(path,file,{contentType:file.type,upsert:false});
  if(upload.error) throw upload.error;
  const old=await platform.from("product_assets").select("id,asset_path").eq("product_id",product.id).eq("asset_kind","cover").maybeSingle();
  if(old.error){await platform.storage.from("product-assets").remove([path]);throw old.error;}
  if(old.data){
    const del=await platform.from("product_assets").delete().eq("id",old.data.id);
    if(del.error){await platform.storage.from("product-assets").remove([path]);throw del.error;}
  }
  const insert=await platform.from("product_assets").insert({product_id:product.id,asset_path:path,asset_kind:"cover",alt_text:product.title,sort_order:0});
  if(insert.error){await platform.storage.from("product-assets").remove([path]);throw insert.error;}
  if(old.data) await platform.storage.from("product-assets").remove([old.data.asset_path]);
}

async function replaceDigitalFile(product,file) {
  if(!file) return;
  const allowed=["application/pdf","application/epub+zip","application/zip","application/x-zip-compressed","application/x-7z-compressed","application/octet-stream","application/vnd.android.package-archive","application/vnd.microsoft.portable-executable","video/mp4","audio/mpeg"];
  if(!allowed.includes(file.type)||file.size<=0||file.size>500*1024*1024) throw new Error("File tidak sesuai allowlist atau melebihi batas 500 MB.");
  const path=currentUser.id+"/"+product.id+"/"+crypto.randomUUID()+"-"+safeFileName(file.name);
  const upload=await platform.storage.from("product-files").upload(path,file,{contentType:file.type,upsert:false});
  if(upload.error) throw upload.error;
  const old=await platform.from("product_files").select("id,object_path").eq("product_id",product.id).eq("is_primary",true).maybeSingle();
  if(old.error){await platform.storage.from("product-files").remove([path]);throw old.error;}
  if(old.data){
    const del=await platform.from("product_files").delete().eq("id",old.data.id);
    if(del.error){await platform.storage.from("product-files").remove([path]);throw del.error;}
  }
  const insert=await platform.from("product_files").insert({product_id:product.id,object_path:path,file_name:file.name.slice(0,255),mime_type:file.type,size_bytes:file.size,version:1,is_primary:true});
  if(insert.error){await platform.storage.from("product-files").remove([path]);throw insert.error;}
  if(old.data) await platform.storage.from("product-files").remove([old.data.object_path]);
}

$("productForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("saveProduct");
  button.disabled=true;button.textContent="Menyimpan...";
  try{
    const title=$("productTitle").value.trim();
    const typeId=$("productType").value;
    const categoryId=$("productCategory").value;
    if(!typeId||!categoryId) throw new Error("The product type and category must have an active mapping.");
    const payload={product_type_id:typeId,category_id:categoryId,title,slug:slugify($("productSlug").value||title),description:$("productDescription").value.trim(),price:Number($("productPrice").value),currency:"IDR",status:$("productStatus").value};
    if(!Number.isFinite(payload.price)||payload.price<0) throw new Error("The price is invalid.");
    let saved;
    if($("productId").value){
      const result=await platform.from("products").update(payload).eq("id",$("productId").value).select().single();
      if(result.error) throw result.error;
      saved=result.data;
    }else{
      const result=await platform.from("products").insert({...payload,seller_id:currentUser.id}).select().single();
      if(result.error) throw result.error;
      saved=result.data;
    }
    await replaceCover(saved,$("productCover").files[0]);
    await replaceDigitalFile(saved,$("productFile").files[0]);
    $("productForm").hidden=true;
    state.editingProduct=null;
    await Promise.all([loadProducts(),loadOverview()]);
    notify("Product saved.");
  }catch(error){notify(error.message||"Product could not be saved.");}
  finally{button.disabled=false;button.textContent="Save product";}
});

$("productTitle").addEventListener("input",()=>{if(!$("productId").value||!$("productSlug").dataset.edited)$("productSlug").value=slugify($("productTitle").value);});
$("productSlug").addEventListener("input",()=>{$("productSlug").dataset.edited="true";});
$("productFilter").addEventListener("input",renderProducts);
$("productRows").addEventListener("click",async(event)=>{
  const edit=event.target.closest("[data-edit-product]");
  const status=event.target.closest("[data-product-status]");
  if(edit){openProductForm(state.products.find((p)=>p.id===edit.dataset.editProduct));return;}
  if(status){
    const result=await platform.from("products").update({status:status.dataset.nextStatus}).eq("id",status.dataset.productStatus);
    if(result.error){notify(result.error.message);return;}
    await Promise.all([loadProducts(),loadOverview()]);
    notify("Product status updated.");
  }
});

$("categoryForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const name=$("categoryName").value.trim();
  const result=await platform.from("categories").insert({name,slug:slugify(name),description:$("categoryDescription").value.trim(),is_active:true});
  if(result.error){notify(result.error.message);return;}
  $("categoryForm").reset();
  await Promise.all([loadTaxonomy(),loadOverview()]);
  notify("Category added.");
});
$("categoryRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-category-toggle]");
  if(!button)return;
  const result=await platform.from("categories").update({is_active:button.dataset.active!=="true"}).eq("id",button.dataset.categoryToggle);
  if(result.error){notify(result.error.message);return;}
  await Promise.all([loadTaxonomy(),loadOverview()]);
  notify("Status kategori diperbarui.");
});

$("typeForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const name=$("typeName").value.trim();
  const result=await platform.from("product_types").insert({name,slug:slugify(name),description:$("typeDescription").value.trim(),is_active:true});
  if(result.error){notify(result.error.message);return;}
  $("typeForm").reset();
  await loadTaxonomy();
  notify("Product type added.");
});
$("typeRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-type-toggle]");
  if(!button)return;
  const result=await platform.from("product_types").update({is_active:button.dataset.active!=="true"}).eq("id",button.dataset.typeToggle);
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();
  notify("Product type status updated.");
});
$("mappingForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const result=await platform.from("product_type_categories").insert({product_type_id:$("mappingType").value,category_id:$("mappingCategory").value});
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();notify("Pemetaan kategori ditambahkan.");
});
$("mappingRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-remove-mapping]");
  if(!button)return;
  if(!window.confirm("Remove this type-to-category mapping? Existing products may prevent its deletion."))return;
  const result=await platform.from("product_type_categories").delete().eq("product_type_id",button.dataset.removeMapping).eq("category_id",button.dataset.categoryId);
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();notify("Mapping removed.");
});

async function loadReviews(){
  $("reviewRows").innerHTML='<tr><td colspan="5">Loading review queue…</td></tr>';
  const {data,error}=await platform.from("product_revisions").select("id,product_id,seller_id,proposed_title,proposed_slug,proposed_description,proposed_price,proposed_currency,seller_note,status,created_at").eq("status","pending_review").order("created_at",{ascending:true});
  if(error){$("reviewRows").innerHTML='<tr><td colspan="5">'+esc(error.message)+'</td></tr>';return;}
  state.revisions=data||[];
  const productIds=[...new Set(state.revisions.map((r)=>r.product_id))];
  const sellerIds=[...new Set(state.revisions.map((r)=>r.seller_id))];
  const [products,profiles]=await Promise.all([
    productIds.length?platform.from("products").select("id,title").in("id",productIds):Promise.resolve({data:[]}),
    sellerIds.length?platform.from("profiles").select("id,display_name").in("id",sellerIds):Promise.resolve({data:[]}),
  ]);
  const pmap=new Map((products.data||[]).map((p)=>[p.id,p.title]));
  const smap=new Map((profiles.data||[]).map((p)=>[p.id,p.display_name]));
  $("reviewRows").innerHTML=state.revisions.length?state.revisions.map((r)=>
    '<tr><td><strong>'+esc(pmap.get(r.product_id)||"Product")+'</strong><small>Proposal: '+esc(r.proposed_title)+' · '+esc(r.proposed_slug)+'</small></td>'+
    '<td>'+esc(smap.get(r.seller_id)||"Seller")+'</td><td>'+money(r.proposed_price,r.proposed_currency)+'</td>'+
    '<td><input class="admin-review-note" data-review-note="'+r.id+'" maxlength="2000" placeholder="Feedback (required to reject)"></td>'+
    '<td><button data-review="'+r.id+'" data-decision="approved">Approve</button><button data-review="'+r.id+'" data-decision="rejected">Reject</button></td></tr>'
  ).join(""):'<tr><td colspan="5">No product revisions are awaiting review.</td></tr>';
}
$("reviewRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-review]");
  if(!button)return;
  const revision=state.revisions.find((r)=>r.id===button.dataset.review);
  const note=document.querySelector('[data-review-note="'+button.dataset.review+'"]').value.trim();
  if(button.dataset.decision==="rejected"&&!note){notify("Add a review note before rejecting a revision.");return;}
  const result=await platform.from("product_revisions").update({status:button.dataset.decision,review_note:note||null}).eq("id",button.dataset.review);
  if(result.error){notify(result.error.message);return;}
  await Promise.all([loadReviews(),loadProducts(),loadOverview()]);
  notify(button.dataset.decision==="approved"?"Revision approved.":"Revision rejected.");
});
$("refreshReviews").addEventListener("click",loadReviews);

async function loadProductComments(){
  $("productCommentRows").innerHTML='<tr><td colspan="5">Loading pending comments…</td></tr>';
  const {data,error}=await platform.from("product_comments")
    .select("id,product_id,user_id,body,status,created_at")
    .eq("status","pending")
    .order("created_at",{ascending:true});
  if(error){
    $("productCommentRows").innerHTML='<tr><td colspan="5">'+esc(error.message)+'</td></tr>';
    return;
  }
  state.comments=data||[];
  $("productCommentRows").innerHTML=state.comments.length?state.comments.map((comment)=>
    '<tr><td><strong>Product</strong><small>'+esc(String(comment.product_id).slice(0,8))+'…</small></td>'+
    '<td><strong>'+esc(comment.author||"Gicomm member")+'</strong><small>'+esc(String(comment.user_id).slice(0,8))+'…</small></td>'+
    '<td class="admin-comment-body">'+esc(comment.body)+'</td>'+
    '<td>'+esc(new Date(comment.created_at).toLocaleString("id-ID"))+'</td>'+
    '<td><button data-comment-moderation="'+esc(comment.id)+'" data-comment-status="published">Publish</button>'+
    '<button data-comment-moderation="'+esc(comment.id)+'" data-comment-status="hidden">Hide</button></td></tr>'
  ).join(""):'<tr><td colspan="5">No comments are waiting for review.</td></tr>';
}
$("refreshProductComments").addEventListener("click",loadProductComments);
$("productCommentRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-comment-moderation]");
  if(!button)return;
  const id=button.dataset.commentModeration;
  const status=button.dataset.commentStatus;
  const comment=state.comments.find(item=>item.id===id);
  if(!comment||!["published","hidden"].includes(status))return;
  button.disabled=true;
  const result=await platform.from("product_comments").update({status}).eq("id",id);
  if(result.error){
    button.disabled=false;
    notify(result.error.message||"Comment moderation failed.");
    return;
  }
  await loadProductComments();
  notify(status==="published"?"Comment published.":"Comment hidden.");
});

async function loadSellerApplications() {
  const rows=$("sellerApplicationRows");
  rows.innerHTML='<tr><td colspan="5">Loading applications…</td></tr>';
  const [applications,categories]=await Promise.all([
    platform.functions.invoke("gicomm-admin",{body:{action:"list_seller_applications"}}),
    platform.from("categories").select("id,name"),
  ]);
  if(applications.error||categories.error) {
    const error=applications.error||categories.error;
    rows.innerHTML='<tr><td colspan="5">'+esc(error.message)+'</td></tr>';
    notify(error.message);
    return;
  }
  state.applications=applications.data?.applications||[];
  const names=new Map((categories.data||[]).map((category)=>[category.id,category.name]));
  rows.innerHTML=state.applications.length?state.applications.map((application)=>{
    const created=application.created_at?new Date(application.created_at).toLocaleDateString("en-US"):"—";
    const categoryNames=(application.category_ids||[]).map((id)=>names.get(id)||"Inactive category").join(", ");
    const pending=application.status==="pending";
    return '<tr><td><strong>'+esc(application.store_name)+'</strong><small>'+esc(application.display_name)+' · '+esc(application.email)+' · @'+esc(application.username)+' · '+created+'</small></td>'+
      '<td class="admin-application-description">'+esc(application.business_description)+(application.portfolio_url?'<small><a href="'+esc(application.portfolio_url)+'" target="_blank" rel="noopener">Portfolio ↗</a></small>':'')+'</td>'+
      '<td>'+esc(categoryNames||"—")+'<small>Reasons: '+esc((application.motivation_codes||[]).join(", ").replaceAll("_"," "))+'</small><small>Experience: '+esc(application.experience_level||"—")+' · Payout preference: '+esc(application.payout_method||"set up later").replaceAll("_"," ")+'</small></td><td>'+statusBadge(application.status)+(application.review_note?'<small>'+esc(application.review_note)+'</small>':'')+'</td>'+
      '<td>'+(pending?'<input class="admin-review-note" data-seller-note="'+esc(application.id)+'" maxlength="1000" placeholder="Feedback (required to reject)"><button data-seller-review="'+esc(application.id)+'" data-decision="approve">Approve</button><button data-seller-review="'+esc(application.id)+'" data-decision="reject">Reject</button>':'<small>Reviewed '+(application.reviewed_at?new Date(application.reviewed_at).toLocaleDateString("en-US"):"")+'</small>')+'</td></tr>';
  }).join(""):'<tr><td colspan="5">No Seller applications have been submitted.</td></tr>';
}
$("refreshSellerApplications").addEventListener("click",loadSellerApplications);
$("sellerApplicationRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-seller-review]");
  if(!button)return;
  const note=document.querySelector('[data-seller-note="'+button.dataset.sellerReview+'"]')?.value.trim()||"";
  if(button.dataset.decision==="reject"&&note.length<3) {
    notify("Add at least three characters of feedback before rejecting.");
    return;
  }
  if(button.dataset.decision==="approve"&&!window.confirm("Approve this application and grant Seller access?")) return;
  button.disabled=true;
  const result=await platform.functions.invoke("gicomm-admin",{body:{
    action:"review_seller_application",
    application_id:button.dataset.sellerReview,
    decision:button.dataset.decision,
    review_note:note,
  }});
  if(result.error) {
    notify(result.error.message);
    button.disabled=false;
    return;
  }
  await Promise.all([loadSellerApplications(),loadUsers()]);
  notify(button.dataset.decision==="approve"?"Application approved; Seller access granted.":"Application rejected with feedback.");
});

async function loadMarketplaceSettings() {
  $("marketplaceSettingsMessage").textContent="Loading current settings…";
  const {data,error}=await platform.functions.invoke("gicomm-admin",{body:{action:"get_marketplace_settings"}});
  if(error) {
    $("marketplaceSettingsMessage").textContent=error.message;
    return;
  }
  $("buyerRegistrationEnabled").checked=Boolean(data.buyer_registration_enabled);
  $("sellerApplicationsEnabled").checked=Boolean(data.seller_applications_enabled);
  $("termsVersion").value=data.terms_version||"";
  $("termsText").value=data.terms_text||"";
  $("privacyVersion").value=data.privacy_version||"";
  $("privacyText").value=data.privacy_text||"";
  $("sellerPolicyVersion").value=data.seller_policy_version||"";
  $("sellerPolicyText").value=data.seller_policy_text||"";
  $("sellerApplicationsEnabled").disabled=data.seller_onboarding_ready!==true;
  $("sellerApplicationsReadiness").textContent=data.seller_onboarding_ready===true
    ?"Seller onboarding feature flag is enabled. Applications can be accepted according to the marketplace setting."
    :"Seller application submission is locked. The separate Seller Studio has not been released; the feature flag remains off on the backend.";
  $("marketplaceSettingsMessage").textContent="Settings loaded. Policy text is shown publicly and its accepted version is recorded."; 
}
$("marketplaceSettingsForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("saveMarketplaceSettings");
  const message=$("marketplaceSettingsMessage");
  button.disabled=true;
  message.textContent="Saving settings…";
  try {
    const {error}=await platform.functions.invoke("gicomm-admin",{body:{
      action:"update_marketplace_settings",
      buyer_registration_enabled:$("buyerRegistrationEnabled").checked,
      seller_applications_enabled:$("sellerApplicationsEnabled").checked,
      terms_version:$("termsVersion").value.trim(),
      terms_text:$("termsText").value.trim(),
      privacy_version:$("privacyVersion").value.trim(),
      privacy_text:$("privacyText").value.trim(),
      seller_policy_version:$("sellerPolicyVersion").value.trim(),
      seller_policy_text:$("sellerPolicyText").value.trim(),
    }});
    if(error) throw error;
    message.textContent="Marketplace settings saved.";
    notify("Marketplace settings saved.");
  } catch(error) {
    message.textContent=error.message||"Marketplace settings could not be saved.";
    notify(message.textContent);
  } finally {
    button.disabled=false;
  }
});

async function loadUsers(){
  $("userRows").innerHTML='<tr><td colspan="5">Loading user accounts…</td></tr>';
  const {data,error}=await platform.functions.invoke("gicomm-admin",{body:{action:"list_users"}});
  if(error){$("userRows").innerHTML='<tr><td colspan="5">The user directory could not be loaded.</td></tr>';notify(error.message);return;}
  state.users=data?.users||[];
  $("userRows").innerHTML=state.users.map((user)=>{
    const role=user.role||"buyer";
    const roleLabel=role==="admin"?"Admin":role==="seller"?"Seller":"Buyer";
    const created=user.created_at?new Date(user.created_at).toLocaleDateString("en-US"):"—";
    const last=user.last_sign_in_at?new Date(user.last_sign_in_at).toLocaleString("en-US"):"Never";
    const roleAction = user.id === currentUser.id
      ? '<small>Current Admin account</small>'
      : role === "admin"
        ? '<small>Admin access is managed through bootstrap configuration.</small>'
        : role === "seller"
          ? '<button data-demote-seller="'+user.id+'">Return to Buyer</button>'
          : '<small>Buyer accounts become Sellers only through approved applications.</small>';
    return '<tr><td><strong>'+esc(user.email||"No email")+'</strong><small>'+esc(user.id)+'</small></td><td>'+created+'</td><td>'+last+'</td><td>'+statusBadge(roleLabel.toLowerCase())+' '+esc(roleLabel)+'</td><td>'+roleAction+'</td></tr>';
  }).join("")||'<tr><td colspan="5">No accounts found.</td></tr>';
}
$("refreshUsers").addEventListener("click",loadUsers);
$("userRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-demote-seller]");
  if(!button)return;
  const result=await platform.functions.invoke("gicomm-admin",{body:{action:"set_role",user_id:button.dataset.demoteSeller,role:"buyer"}});
  if(result.error){notify(result.error.message);return;}
  if(result.data?.error){notify(result.data.error);return;}
  await loadUsers();notify("User role updated. The user may need to sign in again.");
});

$("adminLogout").addEventListener("click",async()=>{
  $("adminLogout").disabled=true;
  try{await signOut();window.location.replace("index.html");}
  catch(error){$("adminLogout").disabled=false;notify(error.message||"Could not sign out.");}
});

async function boot(){
  if (isDemoAdmin) enableDemoAdminReadOnlyMode();
  try{
    await Promise.all([loadProducts(),loadTaxonomy(),loadOverview()]);
    notice(isDemoAdmin
      ? "DEMO ADMIN · Read-only preview. Sample data is stored in this browser only; no server roles, backend records, payments, or production settings can be changed."
      : "Gicomm backend is active. Roles, listing ownership, and moderation are enforced by the server. File uploads are not active yet.");
  }catch(error){notice("Some Admin data could not be loaded: "+(error.message||"Unknown error"));}
}
await boot();
