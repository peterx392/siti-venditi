import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Client Supabase per l'invio e la verifica del codice di accesso via email. */
export function supabaseAuth(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

export function validEmail(v: unknown): v is string {
  return typeof v === "string" && v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}
