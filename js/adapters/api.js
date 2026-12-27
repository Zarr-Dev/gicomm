import { querySupabasePublicCatalog, isSupabasePublicCatalogQuery, createSupabasePublicSignedUrl } from "./supabase-public.js";
import { supabase, SUPABASE_PUBLISHABLE_KEY } from "./supabase-client.js";
import {
  demoMarketplaceSettings,
  getDemoProfile,
  getDemoUser,
  hasDemoAccount,
  isBackendUnavailable,
  isDemoUser,
  queryDemoData,
  signInDemoAccount,
  signOutDemo,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_USERNAME,
  DEMO_BUYER_EMAIL,
  DEMO_BUYER_USERNAME,
  signUpDemoAccount,
  updateDemoPassword,
  updateDemoProfile,
} from "../components/demo-mode.js";
// Browser API adapter. Production authorization and data filtering are enforced by Supabase Auth + RLS.
export const SUPABASE_EDGE_API_ROOT = "https://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api";

export function resolveApiRoot(hostname = "") {
  const host = String(hostname || "").toLowerCase();
  if (host.endsWith(".onrender.com")) return SUPABASE_EDGE_API_ROOT;
  return "/api";
}

const API_ROOT = typeof window !== "undefined"
  ? resolveApiRoot(window.location.hostname)
  : "/api";
const isProductionRuntime = () => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return !["localhost", "127.0.0.1", "::1"].includes(host) && !host.endsWith(".localhost");
};

function toError(payload, fallback = "Layanan Gicomm tidak dapat dijangkau.") {
  const detail = payload?.error || payload;
  const error = new Error(detail?.message || fallback);
  if (detail?.code) error.code = detail.code;
  if (payload?.status) error.status = payload.status;
  return error;
}

export function buildApiRequestOptions(options = {}) {
  const hasBody = options.body !== undefined && options.body !== null;
  return {
    ...options,
    credentials: options.credentials || "same-origin",
    headers: {
      Accept: "application/json",
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  };
}

async function authorizationHeaders(extra = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    Accept: "application/json",
    apikey: SUPABASE_PUBLISHABLE_KEY,
    ...(session?.access_token ? { Authorization: "Bearer " + session.access_token } : {}),
    ...extra,
  };
}

async function request(path, options = {}) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const requestOptions = buildApiRequestOptions(options);
    requestOptions.headers = {
      ...requestOptions.headers,
      apikey: SUPABASE_PUBLISHABLE_KEY,
      ...(session?.access_token ? { Authorization: "Bearer " + session.access_token } : {}),
    };
    const response = await fetch(API_ROOT + path, requestOptions);
    const payload = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const error = toError(payload, "Permintaan Gicomm gagal (" + response.status + ").");
      error.status = response.status;
      if (!error.code && [404, 502, 503, 504].includes(response.status)) error.code = "BACKEND_UNAVAILABLE";
      return { payload, error };
    }
    if (response.status !== 204 && (payload === null || typeof payload !== "object")) {
      const error = new Error("Gicomm API returned an unexpected response.");
      error.code = "BACKEND_UNAVAILABLE";
      error.status = response.status;
      return { payload: null, error };
    }
    return { payload, error: null };
  } catch (cause) {
    const error = new Error(cause?.message || "Backend Gicomm belum tersedia.");
    error.code = "BACKEND_UNAVAILABLE";
    return { payload: null, error };
  }
}
class ApiQuery {
  constructor(table) {
    this.table = table;
    this.action = "select";
    this.columns = "*";
    this.filters = [];
    this.orders = [];
    this.payload = null;
    this.returning = false;
    this.singleMode = null;
    this.options = {};
  }

  select(columns = "*", options = {}) {
    this.columns = columns;
    this.options = options || {};
    if (this.action !== "select") this.returning = true;
    return this;
  }

  eq(column, value) {
    this.filters.push({ column, op: "eq", value });
    return this;
  }

  in(column, values) {
    this.filters.push({ column, op: "in", value: values });
    return this;
  }

  order(column, options = {}) {
    this.orders.push({ column, ascending: options.ascending !== false });
    return this;
  }

  insert(payload) {
    this.action = "insert";
    this.payload = payload;
    return this;
  }

  update(payload) {
    this.action = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.action = "delete";
    return this;
  }

  single() {
    this.singleMode = "single";
    return this;
  }

  maybeSingle() {
    this.singleMode = "maybe";
    return this;
  }

  async execute() {
    const queryBody = {
      action: this.action,
      columns: this.columns,
      filters: this.filters,
      orders: this.orders,
      payload: this.payload,
      returning: this.returning,
      single: this.singleMode,
      head: Boolean(this.options.head),
      count: this.options.count || null,
    };
    const demoUser = getDemoUser().user;
    if (!isProductionRuntime() && isDemoUser(demoUser) && (
      demoUser.app_metadata?.role === "admin" || this.table === "saved_products"
    )) {
      return queryDemoData({ table: this.table, ...queryBody });
    }
    if (this.table === "saved_products") {
      const { payload, error } = await request("/catalog-wishlist", {
        method: "POST",
        body: JSON.stringify(queryBody),
      });
      if (error) return { data: null, error, count: null };
      return { data: payload?.data ?? null, error: null, count: payload?.count ?? null };
    }
    if (isSupabasePublicCatalogQuery(this.table, queryBody)) {
      return querySupabasePublicCatalog({ table: this.table, ...queryBody });
    }
    const { payload, error } = await request("/data/" + encodeURIComponent(this.table), {
      method: "POST",
      body: JSON.stringify(queryBody),
    });
    if (!isProductionRuntime() && error && isBackendUnavailable(error)) {
      return queryDemoData({ table: this.table, ...queryBody });
    }
    if (error) return { data: null, error, count: null };
    return {
      data: payload?.data ?? null,
      error: null,
      count: payload?.count ?? null,
    };
  }

  then(resolve, reject) {
    return this.execute().then(resolve, reject);
  }
}

const auth = {
  async getUser() {
    if (!isProductionRuntime()) {
      const demo = getDemoUser();
      if (demo.user) return { data: { user: demo.user, demo: true }, error: null };
    }
    const result = await supabase.auth.getUser();
    return { data: { user: result.data?.user || null, demo: false }, error: result.error || null };
  },

  async signUp({ email, password, options = {} }) {
    const normalizedEmail = String(email || "").trim();
    const metadata = options.data || {};
    if (!isProductionRuntime() && typeof window === "undefined") {
      try {
        return { data: await signUpDemoAccount({
          email: normalizedEmail,
          password,
          display_name: metadata.display_name || "",
          username: metadata.username || "",
          accepted_terms: metadata.accepted_terms === true,
          accepted_privacy: metadata.accepted_privacy === true,
          terms_version: metadata.terms_version || "",
          privacy_version: metadata.privacy_version || "",
          favorite_categories: metadata.favorite_categories || [],
          discovery_source: metadata.discovery_source || "",
        }), error: null };
      } catch (error) {
        return { data: null, error };
      }
    }
    try {
      const result = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: { data: metadata, emailRedirectTo: options.emailRedirectTo },
      });
      if (result.error && !isProductionRuntime() && isBackendUnavailable(result.error)) {
        const data = await signUpDemoAccount({
          email: normalizedEmail,
          password,
          display_name: metadata.display_name || "",
          username: metadata.username || "",
          accepted_terms: metadata.accepted_terms === true,
          accepted_privacy: metadata.accepted_privacy === true,
          terms_version: metadata.terms_version || "",
          privacy_version: metadata.privacy_version || "",
          favorite_categories: metadata.favorite_categories || [],
          discovery_source: metadata.discovery_source || "",
        });
        return { data, error: null };
      }
      return { data: result.data || null, error: result.error || null };
    } catch (error) {
      if (!isProductionRuntime()) {
        try {
          return { data: await signUpDemoAccount({
            email: normalizedEmail,
            password,
            display_name: metadata.display_name || "",
            username: metadata.username || "",
            accepted_terms: metadata.accepted_terms === true,
            accepted_privacy: metadata.accepted_privacy === true,
            terms_version: metadata.terms_version || "",
            privacy_version: metadata.privacy_version || "",
            favorite_categories: metadata.favorite_categories || [],
            discovery_source: metadata.discovery_source || "",
          }), error: null };
        } catch (demoError) {
          return { data: null, error: demoError };
        }
      }
      return { data: null, error };
    }
  },

  async getGoogleSignInConfig() {
    return { data: { enabled: true, provider: "google" }, error: null };
  },

  async signInWithGoogle({ redirectTo } = {}) {
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo || window.location.origin + "/login.html" },
    });
  },

  async signInWithGoogleCredential() {
    return { data: null, error: new Error("Gunakan alur Google OAuth Gicomm.") };
  },

  async signInWithPassword({ email, password }) {
    const identifier = String(email || "").trim();
    if (!isProductionRuntime() && hasDemoAccount(identifier)) {
      try {
        return { data: await signInDemoAccount({ email: identifier, password }), error: null };
      } catch (demoError) {
        return { data: null, error: demoError };
      }
    }
    if (identifier.includes("@")) {
      const result = await supabase.auth.signInWithPassword({ email: identifier, password });
      if (result.error && !isProductionRuntime() && hasDemoAccount(identifier)) {
        try {
          return { data: await signInDemoAccount({ email: identifier, password }), error: null };
        } catch (demoError) {
          return { data: null, error: demoError };
        }
      }
      return { data: result.data || null, error: result.error || null };
    }
    const { payload, error } = await request("/auth/username-login", {
      method: "POST",
      body: JSON.stringify({ username: identifier, password }),
    });
    if (error) {
      if (!isProductionRuntime() && hasDemoAccount(identifier)) {
        try {
          return { data: await signInDemoAccount({ email: identifier, password }), error: null };
        } catch (demoError) {
          return { data: null, error: demoError };
        }
      }
      return { data: null, error };
    }
    const session = payload?.data?.session;
    if (!session?.access_token || !session?.refresh_token) {
      return { data: null, error: new Error("Layanan login tidak mengembalikan sesi yang valid.") };
    }
    const result = await supabase.auth.setSession({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
    });
    return { data: result.data || null, error: result.error || null };
  },

  async signOut() {
    if (!isProductionRuntime() && getDemoUser().user) return signOutDemo();
    const result = await supabase.auth.signOut();
    return { error: result.error || null };
  },

  async resetPasswordForEmail(email, options = {}) {
    const result = await supabase.auth.resetPasswordForEmail(String(email || "").trim(), options);
    return { error: result.error || null };
  },

  async updateUser({ password }) {
    if (!isProductionRuntime() && getDemoUser().user) return updateDemoPassword(password);
    const result = await supabase.auth.updateUser({ password });
    return { data: result.data || null, error: result.error || null };
  },
};

const storage = {
  from(bucket) {
    return {
      async upload(path, file, options = {}) {
        try {
          const result = await supabase.storage.from(bucket).upload(path, file, options);
          return { data: result.data || null, error: result.error || null };
        } catch (error) {
          return { data: null, error };
        }
      },
      async remove(paths) {
        try {
          const result = await supabase.storage.from(bucket).remove(Array.isArray(paths) ? paths : [paths]);
          return { data: result.data || null, error: result.error || null };
        } catch (error) {
          return { data: null, error };
        }
      },
      async createSignedUrl(path, expiresIn = 900) {
        try {
          const result = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
          return { data: result.data || null, error: result.error || null };
        } catch (error) {
          return createSupabasePublicSignedUrl(bucket, path, expiresIn);
        }
      },
    };
  },
};


const campaignBanners = {
  async upload(id,file) {
    const demoUser = getDemoUser().user;
    if (!isProductionRuntime() && isDemoUser(demoUser) && demoUser.app_metadata?.role === "admin") {
      return { data: null, error: new Error("Demo administrator is read-only. Banner uploads are disabled in this browser preview.") };
    }
    try {
      const response = await fetch(API_ROOT + "/admin/campaign-banners/" + encodeURIComponent(id) + "/image", {
        method: "POST",
        credentials: "same-origin",
        headers: await authorizationHeaders({ "Content-Type": file.type || "application/octet-stream" }),
        body: file,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) return { data: null, error: toError(payload, "Gambar banner gagal diunggah.") };
      return { data: payload?.data || null, error: null };
    } catch (cause) {
      return { data: null, error: new Error(cause?.message || "Layanan upload banner tidak tersedia.") };
    }
  },
};

const demoPlatformControls = {
  layout:{sections:[
    {id:"home",enabled:true,order:0},
    {id:"categories",enabled:true,order:1},
    {id:"catalog",enabled:true,order:2},
    {id:"creator",enabled:true,order:3},
    {id:"faq",enabled:true,order:4},
  ]},
  ranking:{mode:"balanced",recencyWeight:60,popularityWeight:40,freshnessDays:30},
  catalog:{productsPerPage:24,defaultSort:"recommended",showDemoWhenEmpty:true},
};
function demoAnalytics(rangeDays=30) {
  const days=Math.min(30,Math.max(7,Number(rangeDays)||30));
  const labels=Array.from({length:days},(_,i)=>new Date(Date.now()-(days-i-1)*86400000).toISOString().slice(0,10));
  const trend=(base)=>labels.map((date,index)=>({date,count:Math.max(0,Math.round(base*(.7+index/days*.4)))}));
  return {
    rangeDays:days,generatedAt:new Date().toISOString(),isDemo:true,
    users:{total:42,newInRange:9,active24h:6,buyers:31,sellers:10,admins:1},
    products:{total:18,published:12,draft:4,pendingReview:1,archived:1,newInRange:5},
    wishlist:{totalSaves:86,newInRange:22,productsSaved:11},
    messaging:{conversations:14,newConversations:4,messages:128,messagesInRange:39,activeConversations7d:5,attachments:8},
    applications:{pending:1,approved:8,rejected:2,newInRange:3},
    moderation:{pendingProductRevisions:1,publishedReviews:17,activeCampaignBanners:2},
    trends:{users:trend(2),products:trend(1),saves:trend(4),messages:trend(6)},
    commerce:{paymentsEnabled:false,revenueAvailable:false,ordersAvailable:false},
  };
}
const functions = {
  async invoke(name, { body = {} } = {}) {
    if (name !== "gicomm-admin") return { data: null, error: new Error("Layanan fungsi tidak dikenal.") };
    const demoUser = getDemoUser().user;
    if (isDemoUser(demoUser) && demoUser.app_metadata?.role === "admin") {
      if (body.action === "get_system_health") {
        return { data: null, error: new Error("Demo Admin tidak dapat memeriksa backend sungguhan. Masuk menggunakan akun Admin server yang terhubung.") };
      }
      if (body.action === "get_marketplace_settings") {
        return { data: demoMarketplaceSettings(), error: null };
      }
      if (body.action === "list_users") {
        const result = queryDemoData({ table: "demo_users" });
        return result.error
          ? { data: null, error: result.error }
          : { data: { users: result.data || [] }, error: null };
      }
      if (body.action === "list_seller_applications") {
        return { data: { applications: [] }, error: null };
      }
      if (body.action === "get_platform_controls") {
        return { data: structuredClone(demoPlatformControls), error: null, demo: true };
      }
      if (body.action === "get_admin_analytics") {
        return { data: demoAnalytics(body.range_days), error: null, demo: true };
      }
      if (body.action === "list_analytics_snapshots") {
        return { data: { snapshots: [] }, error: null, demo: true };
      }
      if (body.action === "list_admin_audit") {
        return { data: { entries: [] }, error: null, demo: true };
      }
      return {
        data: null,
        error: new Error("Demo administrator is read-only. This action cannot change backend or production data."),
      };
    }
    const { payload, error } = await request("/functions/gicomm-admin", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { data: payload?.data || null, error };
  },
};

const marketplace = {
  async getStorefrontConfig() {
    const { payload, error } = await request("/storefront/config");
    if (!isProductionRuntime() && error && isBackendUnavailable(error)) {
      return {
        data: { controls: structuredClone(demoPlatformControls), popularity: [], generated_at: new Date().toISOString() },
        error: null,
        demo: true,
      };
    }
    return { data: payload?.data || null, error };
  },
  async getSettings() {
    const { payload, error } = await request("/marketplace/settings");
    if (!isProductionRuntime() && error && isBackendUnavailable(error)) return { data: demoMarketplaceSettings(), error: null, demo: true };
    return { data: payload?.data || null, error };
  },
  async getMySellerApplication() {
    const { payload, error } = await request("/seller/application");
    if (!isProductionRuntime() && error && isBackendUnavailable(error) && getDemoUser().user) return { data: null, error: null, demo: true };
    return { data: payload?.data || null, error };
  },
  async applyForSellerApplication(application) {
    const { payload, error } = await request("/seller/application", {
      method: "POST",
      body: JSON.stringify(application),
    });
    return { data: payload?.data || null, error };
  },
};


const messages = {
  async uploadImage(conversationId, file, viewMode = "full") {
    try {
      const response = await fetch(API_ROOT + "/messages/conversations/" + encodeURIComponent(conversationId) + "/attachments", {
        method: "POST",
        credentials: "same-origin",
        headers: await authorizationHeaders({
          "Content-Type": file.type,
          "X-Gicomm-View-Mode": viewMode,
        }),
        body: file,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) return { data: null, error: toError(payload, "Gambar gagal dikirim (" + response.status + ").") };
      return { data: payload?.data || null, error: null };
    } catch (cause) {
      return { data: null, error: new Error(cause?.message || "Gambar tidak dapat dikirim.") };
    }
  },
  async openImage(attachmentId) {
    try {
      const response = await fetch(API_ROOT + "/messages/attachments/" + encodeURIComponent(attachmentId) + "/content", {
        credentials: "same-origin",
        headers: await authorizationHeaders({ "Accept": "image/*" }),
        cache: "no-store",
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        return { blob: null, error: toError(payload, "Gambar tidak tersedia (" + response.status + ").") };
      }
      const blob = await response.blob();
      if (!blob.type.startsWith("image/")) return { blob: null, error: new Error("Respons bukan file gambar.") };
      return { blob, error: null };
    } catch (cause) {
      return { blob: null, error: new Error(cause?.message || "Gambar tidak dapat dibuka.") };
    }
  },
  async listContacts(query = "") {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    const suffix = params.toString() ? "?" + params.toString() : "";
    const { payload, error } = await request("/messages/contacts" + suffix);
    return { data: payload?.data || [], error };
  },
  async listConversations() {
    const { payload, error } = await request("/messages/conversations");
    return { data: payload?.data || [], error };
  },
  async createConversation(recipientId) {
    const { payload, error } = await request("/messages/conversations", {
      method: "POST",
      body: JSON.stringify({ recipient_id: recipientId }),
    });
    return { data: payload?.data || null, error };
  },
  async listMessages(conversationId) {
    const { payload, error } = await request("/messages/conversations/" + encodeURIComponent(conversationId) + "/messages");
    return { data: payload?.data || [], error };
  },
  async sendMessage(conversationId, body) {
    const { payload, error } = await request("/messages/conversations/" + encodeURIComponent(conversationId) + "/messages", {
      method: "POST",
      body: JSON.stringify({ body }),
    });
    return { data: payload?.data || null, error };
  },
  async markRead(conversationId) {
    const { error } = await request("/messages/conversations/" + encodeURIComponent(conversationId) + "/read", {
      method: "POST",
      body: "{}",
    });
    return { error };
  },
  async archiveConversation(conversationId) {
    const { error } = await request("/messages/conversations/" + encodeURIComponent(conversationId) + "/archive", {
      method: "POST",
      body: "{}",
    });
    return { error };
  },
  async blockConversation(conversationId) {
    const { error } = await request("/messages/conversations/" + encodeURIComponent(conversationId) + "/block", {
      method: "POST",
      body: "{}",
    });
    return { error };
  },
  async reportMessage(messageId, reason, detail = "") {
    const { payload, error } = await request("/messages/messages/" + encodeURIComponent(messageId) + "/report", {
      method: "POST",
      body: JSON.stringify({ reason, detail }),
    });
    return { data: payload?.data || null, error };
  },
};

export const commerce = {
  async getPaymentMethods() {
    const { payload, error } = await request("/commerce/payment-methods");
    return { data: payload?.data || null, error };
  },
  async createCheckout(productId) {
    const { payload, error } = await request("/commerce/checkout", {
      method: "POST",
      body: JSON.stringify({ product_id: String(productId || "") }),
    });
    return { data: payload?.data || null, error };
  },
  async getOrder(orderId) {
    const { payload, error } = await request("/commerce/orders/" + encodeURIComponent(String(orderId || "")));
    return { data: payload?.data || null, error };
  },
  async getLibrary() {
    if (!isProductionRuntime() && isDemoUser(getDemoUser().user)) return { data: { items: [], storage_ready: false, demo: true }, error: null };
    const { payload, error } = await request("/commerce/library");
    return { data: payload?.data || null, error };
  },
  async openLibraryFile(orderId, fileId) {
    if (!isProductionRuntime() && isDemoUser(getDemoUser().user)) return { data: null, error: new Error("Akun demo tidak memiliki akses file pembelian.") };
    const { payload, error } = await request(
      "/commerce/library/" + encodeURIComponent(String(orderId || "")) + "/files/" + encodeURIComponent(String(fileId || "")) + "/open",
      { method: "POST", body: "{}" },
    );
    return { data: payload?.data || null, error };
  },
};

export const platform = {
  mode: "api",
  from(table) {
    return new ApiQuery(table);
  },
  auth,
  commerce,
  storage,
  functions,
  marketplace,
  messages,
  campaignBanners,
  async uploadProfileAvatar(userId, file) {
    if (!file || typeof file.arrayBuffer !== "function") {
      return { data: null, error: new Error("Choose a valid profile image file.") };
    }
    try {
      const response = await fetch(API_ROOT + "/profile/" + encodeURIComponent(userId) + "/avatar", {
        method: "POST",
        credentials: "same-origin",
        headers: await authorizationHeaders({
          "Content-Type": file.type || "application/octet-stream",
        }),
        body: file,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        return { data: null, error: toError(payload, "Profile image upload failed.") };
      }
      return { data: payload?.data || null, error: null };
    } catch (cause) {
      return { data: null, error: new Error(cause?.message || "Profile image service is unavailable.") };
    }
  },
  async getProfile(userId) {
    if (!isProductionRuntime() && isDemoUser(getDemoUser().user)) {
      const profile = getDemoProfile(userId);
      if (!profile) throw new Error("Demo profile was not found.");
      return profile;
    }
    const { payload, error } = await request("/profile/" + encodeURIComponent(userId));
    if (!isProductionRuntime() && error && isBackendUnavailable(error)) {
      const profile = getDemoProfile(userId);
      if (profile) return profile;
    }
    if (error) throw error;
    return payload?.data || null;
  },
  async updateProfile(userId, profile) {
    if (!isProductionRuntime() && isDemoUser(getDemoUser().user)) return updateDemoProfile(userId, profile);
    const { payload, error } = await request("/profile/" + encodeURIComponent(userId), {
      method: "PATCH",
      body: JSON.stringify(profile),
    });
    if (!isProductionRuntime() && error && isBackendUnavailable(error) && isDemoUser(getDemoUser().user)) {
      return updateDemoProfile(userId, profile);
    }
    if (error) throw error;
    return payload?.data || null;
  },
};

export async function checkBackendHealth() {
  const { payload, error } = await request("/health");
  if (error) throw error;
  return payload;
}
