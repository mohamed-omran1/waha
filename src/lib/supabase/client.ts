import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";

/**
 * Browser Supabase client for Client Components.
 * Keeps the @supabase/ssr cookie defaults (httpOnly: false, sameSite: "lax")
 * so createBrowserClient can read the cookie-backed session.
 */
export function createClient() {
  const { url, anonKey } = getSupabasePublicConfig();
  return createBrowserClient(url, anonKey);
}
