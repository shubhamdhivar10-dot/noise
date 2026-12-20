import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Cookie-bound Supabase client for Server Components, Server Actions and Route
 * Handlers. Returns null when Supabase is not configured yet so pages can
 * render a helpful setup notice instead of crashing.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) return null;

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot mutate cookies; the proxy refreshes sessions.
        }
      },
    },
  });
}
