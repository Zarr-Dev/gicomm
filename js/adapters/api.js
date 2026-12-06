// Same-origin API adapter. All authorization and data filtering happens in the Node backend.
const API_ROOT = "/api";

function toError(payload, fallback = "Layanan Gicomm tidak dapat dijangkau.", response = null) {
  const detail = payload?.error || payload;
  const isUnroutedVercelApi = response?.status === 404 &&
    response.headers?.get("x-vercel-error") === "NOT_FOUND";
  const error = new Error(
    isUnroutedVercelApi
      ? "Backend Gicomm belum terhubung ke Preview. Administrator perlu mengatur GICOMM_BACKEND_URL dan GICOMM_PROXY_SECRET."
      : detail?.message || fallback
  );
  if (isUnroutedVercelApi) error.code = "BACKEND_NOT_ROUTED";
  else if (detail?.code) error.code = detail.code;
  return error;
}

async function request(path, options = {}) {
  try {
    const response = await fetch(API_ROOT + path, {
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      ...options,
    });
    const contentType = response.headers.get("content-type") || "";
    const payload = response.status === 204 || !contentType.includes("application/json")
      ? null
      : await response.json().catch(() => null);
    if (!response.ok) return {
      payload,
      error: toError(payload, "Permintaan Gicomm gagal (" + response.status + ").", response),
    };
    return { payload, error: null };
  } catch (cause) {
    return { payload: null, error: new Error(cause?.message || "Backend Gicomm belum tersedia.") };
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
    const { payload, error } = await request("/data/" + encodeURIComponent(this.table), {
      method: "POST",
      body: JSON.stringify({
        action: this.action,
        columns: this.columns,
        filters: this.filters,
        orders: this.orders,
        payload: this.payload,
        returning: this.returning,
        single: this.singleMode,
        head: Boolean(this.options.head),
        count: this.options.count || null,
      }),
    });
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
    const { payload, error } = await request("/auth/me");
    if (error) return { data: { user: null }, error };
    return { data: { user: payload?.user || null }, error: null };
  },

  async signUp({ email, password, options = {} }) {
    const { payload, error } = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        display_name: options.data?.display_name || "",
      }),
    });
    if (error) return { data: null, error };
    return { data: payload?.data || null, error: null };
  },


  async getGoogleSignInConfig() {
    const { payload, error } = await request("/auth/google/config");
    return { data: payload || null, error };
  },

  async signInWithGoogleCredential({ credential, nonce }) {
    const { payload, error } = await request("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential, nonce }),
    });
    return { data: payload?.data || null, error };
  },

  async signInWithPassword({ email, password }) {
    const { payload, error } = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (error) return { data: null, error };
    return { data: payload?.data || null, error: null };
  },

  async signInDemo() {
    const { payload, error } = await request("/auth/demo", {
      method: "POST",
      body: JSON.stringify({}),
    });
    if (error) return { data: null, error };
    return { data: payload?.data || null, error: null };
  },

  async signOut() {
    const { error } = await request("/auth/logout", { method: "POST", body: "{}" });
    return { error };
  },

  async resetPasswordForEmail(email) {
    const { error } = await request("/auth/reset-request", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return { error };
  },

  async updateUser({ password }) {
    const { payload, error } = await request("/auth/password", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    return { data: payload?.data || null, error };
  },
};

const storage = {
  from() {
    return {
      async upload() {
        return { data: null, error: new Error("Penyimpanan file digital belum diaktifkan pada fondasi P0.") };
      },
      async remove() {
        return { data: null, error: new Error("Penghapusan file belum diaktifkan pada fondasi P0.") };
      },
      async createSignedUrl() {
        return { data: null, error: null };
      },
    };
  },
};


const campaignBanners = {
  async upload(id,file) {
    try {
      const response = await fetch(API_ROOT + "/admin/campaign-banners/" + encodeURIComponent(id) + "/image", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": file.type || "application/octet-stream", Accept: "application/json" },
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

const functions = {
  async invoke(name, { body = {} } = {}) {
    if (name !== "gicomm-admin") return { data: null, error: new Error("Layanan fungsi tidak dikenal.") };
    const { payload, error } = await request("/functions/gicomm-admin", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return { data: payload?.data || null, error };
  },
};

export const platform = {
  mode: "api",
  from(table) {
    return new ApiQuery(table);
  },
  auth,
  storage,
  functions,
  campaignBanners,
  async getProfile(userId) {
    const { payload, error } = await request("/profile/" + encodeURIComponent(userId));
    if (error) throw error;
    return payload?.data || null;
  },
  async updateProfile(userId, profile) {
    const { payload, error } = await request("/profile/" + encodeURIComponent(userId), {
      method: "POST",
      body: JSON.stringify(profile),
    });
    return { data: payload?.data || null, error };
  },

  async getPreferences() {
    const { payload, error } = await request("/preferences");
    return { data: payload?.data || null, error };
  },
  async updatePreferences(preferences) {
    const { payload, error } = await request("/preferences", {
      method: "POST",
      body: JSON.stringify({ preferences }),
    });
    return { data: payload?.data || null, error };
  },
};

export async function checkBackendHealth() {
  const { payload, error } = await request("/health");
  if (error) throw error;
  return payload;
}
