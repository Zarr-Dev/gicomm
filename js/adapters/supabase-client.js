export const SUPABASE_URL = "https://ozuvawktzvfhofsmqrkg.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT";

const AUTH_OPTIONS = {
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: true,
  flowType: "pkce",
  storageKey: "gicomm-supabase-auth-v1",
};

let clientPromise;

async function getClient() {
  if (!clientPromise) {
    clientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm")
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: AUTH_OPTIONS }))
      .catch((error) => {
        clientPromise = null;
        throw error;
      });
  }
  return clientPromise;
}

// Lazy facades keep Node-based static tests importable without attempting a
// browser-only CDN import. Calls in a browser still use the official client.
const auth = new Proxy({}, {
  get(_target, method) {
    if (typeof method !== "string") return undefined;
    return async (...args) => {
      const client = await getClient();
      const operation = client.auth[method];
      if (typeof operation !== "function") throw new Error("Unsupported Supabase Auth operation: " + method);
      return operation.apply(client.auth, args);
    };
  },
});

const storage = {
  from(bucket) {
    return new Proxy({}, {
      get(_target, method) {
        if (typeof method !== "string") return undefined;
        return async (...args) => {
          const client = await getClient();
          const bucketClient = client.storage.from(bucket);
          const operation = bucketClient[method];
          if (typeof operation !== "function") throw new Error("Unsupported Supabase Storage operation: " + method);
          return operation.apply(bucketClient, args);
        };
      },
    });
  },
};

export const supabase = { auth, storage };
