/**
 * Reads Supabase connection settings from the environment.
 * Only the public anon key is ever used — authorization is enforced by
 * Row Level Security, so no service-role key is required anywhere in the app.
 */
export function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim().replace(/\/$/, "");
  const anonKey = (
    process.env.SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  ).trim();
  const configured = Boolean(url && anonKey && url.startsWith("http"));
  return { url, anonKey, configured };
}
