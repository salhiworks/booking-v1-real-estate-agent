import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

function isUsable(value: string | undefined): boolean {
  if (!value) return false;
  if (value.startsWith("PASTE_")) return false;
  if (value.includes("YOUR_SUPABASE_URL") || value.includes("YOUR_PUBLISHABLE_KEY")) {
    return false;
  }
  return true;
}

export const isSupabaseConfigured =
  isUsable(rawUrl) && isUsable(rawKey) && /^https?:\/\//.test(rawUrl || "");

// Fallback dummy values keep createClient from throwing during import when env isn't set.
// The app shows a setup screen instead of a white page in that case.
const SAFE_URL = isSupabaseConfigured ? (rawUrl as string) : "https://placeholder.supabase.co";
const SAFE_KEY = isSupabaseConfigured ? (rawKey as string) : "placeholder-anon-key";

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "Supabase environment variables are not set. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file, then restart the dev server."
  );
}

export const supabase = createClient(SAFE_URL, SAFE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
