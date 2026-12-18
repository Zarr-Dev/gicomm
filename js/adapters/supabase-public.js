// Public, read-only Supabase Data API adapter for the published marketplace catalog.
// The publishable key is intentionally public; Row Level Security remains the authorization boundary.
export const SUPABASE_PUBLIC_URL = "https://ozuvawktzvfhofsmqrkg.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT";

const PUBLIC_TABLES = Object.freeze({
  categories: new Set(["id","name","slug","description","is_active","created_at"]),
  product_types: new Set(["id","name","slug","description","is_active","created_at"]),
  product_type_categories: new Set(["product_type_id","category_id","created_at"]),
  products: new Set(["id","seller_id","product_type_id","category_id","title","slug","description","price","currency","status","created_at","updated_at"]),
  product_details: new Set(["product_id","tagline","highlights","included_files","requirements","compatibility","languages","license_type","version_label","update_policy","support_policy","created_at","updated_at"]),
  product_assets: new Set(["id","product_id","asset_path","asset_kind","alt_text","sort_order","created_at"]),
  profiles: new Set(["id","username","display_name","avatar_path","bio","website_url","created_at","updated_at"]),
  reviews: new Set(["id","product_id","order_item_id","buyer_id","rating","title","body","status","created_at","updated_at"]),
});

const SAFE_FILTER_VALUE = /^[a-zA-Z0-9_:.@+\- ]{1,180}$/;
const SAFE_IDENTIFIER = /^[a-z_][a-z0-9_]*$/i;

function errorFromPayload(payload, status) {
  const error = new Error(payload?.message || payload?.error_description || "Supabase catalog request failed.");
  error.code = payload?.code || payload?.error || "SUPABASE_REQUEST_FAILED";
  error.status = status;
  if (payload?.details) error.details = payload.details;
  if (payload?.hint) error.hint = payload.hint;
  return error;
}

function normalizeFilterValue(value) {
  if (typeof value === "boolean") return String(value);
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string" && SAFE_FILTER_VALUE.test(value)) return value;
  throw new Error("Unsupported Supabase catalog filter value.");
}

export function isSupabasePublicCatalogQuery(table, query) {
  if (!Object.hasOwn(PUBLIC_TABLES, table) || query?.action !== "select") return false;
  if (table === "products") {
    return (query.filters || []).some((filter) => filter.column === "status" && filter.op === "eq" && filter.value === "published");
  }
  if (table === "product_details" || table === "product_assets" || table === "reviews") {
    return Array.isArray(query.filters) && query.filters.some((filter) => filter.column === "product_id" && ["eq","in"].includes(filter.op));
  }
  return true;
}

export async function querySupabasePublicCatalog({ table, columns = "*", filters = [], orders = [], single = null, head = false, count = null }) {
  const allowedColumns = PUBLIC_TABLES[table];
  if (!allowedColumns) return { data: null, error: new Error("This table is not part of the public catalog."), count: null };

  const requestedColumns = String(columns || "*").split(",").map((column) => column.trim());
  if (requestedColumns.some((column) => column !== "*" && (!SAFE_IDENTIFIER.test(column) || !allowedColumns.has(column)))) {
    return { data: null, error: new Error("The selected catalog columns are not allowed."), count: null };
  }

  const url = new URL(SUPABASE_PUBLIC_URL + "/rest/v1/" + encodeURIComponent(table));
  url.searchParams.set("select", requestedColumns.join(","));
  try {
    for (const filter of filters || []) {
      if (!filter || !SAFE_IDENTIFIER.test(filter.column) || !allowedColumns.has(filter.column)) throw new Error("Unsupported Supabase catalog filter column.");
      if (filter.op === "eq") {
        url.searchParams.set(filter.column, "eq." + normalizeFilterValue(filter.value));
      } else if (filter.op === "in" && Array.isArray(filter.value) && filter.value.length <= 100) {
        const values = filter.value.map(normalizeFilterValue);
        url.searchParams.set(filter.column, "in.(" + values.join(",") + ")");
      } else {
        throw new Error("Unsupported Supabase catalog filter operator.");
      }
    }
    if (orders?.length) {
      const orderValue = orders.map((order) => {
        if (!SAFE_IDENTIFIER.test(order.column) || !allowedColumns.has(order.column)) throw new Error("Unsupported Supabase catalog order column.");
        return order.column + "." + (order.ascending === false ? "desc" : "asc");
      }).join(",");
      url.searchParams.set("order", orderValue);
    }
    url.searchParams.set("limit", single ? "1" : "500");
    const headers = {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
      Accept: "application/json",
    };
    if (count) headers.Prefer = "count=" + (count === true ? "exact" : String(count));
    const response = await fetch(url, {
      method: head ? "HEAD" : "GET",
      headers,
      mode: "cors",
      cache: "no-store",
    });
    const payload = head ? null : await response.json().catch(() => null);
    if (!response.ok) return { data: null, error: errorFromPayload(payload, response.status), count: null };
    const data = Array.isArray(payload) ? payload : [];
    const range = response.headers.get("content-range");
    const parsedCount = range && range.includes("/") && range.split("/")[1] !== "*"
      ? Number(range.split("/")[1])
      : null;
    if (single === "single" && !data.length) {
      return { data: null, error: new Error("Expected one catalog record, but no record was found."), count: parsedCount };
    }
    return {
      data: single ? (data[0] || null) : (head ? null : data),
      error: null,
      count: Number.isFinite(parsedCount) ? parsedCount : null,
    };
  } catch (error) {
    return { data: null, error, count: null };
  }
}

export async function createSupabasePublicSignedUrl(bucket, objectPath, expiresIn = 900) {
  const safeBucket = String(bucket || "");
  const safePath = String(objectPath || "").replace(/^\/+/, "");
  if (!/^[a-z0-9-]{1,60}$/.test(safeBucket) || !safePath || safePath.split("/").some((part) => !part || part === "." || part === "..")) {
    return { data: null, error: new Error("Invalid Supabase Storage object path.") };
  }
  const duration = Math.max(60, Math.min(3600, Number(expiresIn) || 900));
  const path = safePath.split("/").map(encodeURIComponent).join("/");
  try {
    const response = await fetch(SUPABASE_PUBLIC_URL + "/storage/v1/object/sign/" + encodeURIComponent(safeBucket) + "/" + path, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ expiresIn: duration }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) return { data: null, error: errorFromPayload(payload, response.status) };
    const signed = payload?.signedURL || payload?.signedUrl || payload?.data?.signedUrl;
    if (typeof signed !== "string" || !signed) return { data: null, error: new Error("Supabase did not return a signed media URL.") };
    return { data: { signedUrl: new URL(signed, SUPABASE_PUBLIC_URL).toString() }, error: null };
  } catch (error) {
    return { data: null, error };
  }
}
