import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm";

export const SUPABASE_URL = "https://ozuvawktzvfhofsmqrkg.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: "pkce",
    storageKey: "gicomm-supabase-auth-v1",
  },
});
