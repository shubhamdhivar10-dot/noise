import { redirect } from "next/navigation";
import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./supabase/server";
import type { Profile } from "./types";

export interface SessionContext {
  supabase: SupabaseClient;
  user: User;
  profile: Profile;
}

/**
 * Resolves the signed-in user and their profile once per request.
 * Returns null when Supabase is not configured or nobody is signed in.
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const fallback: Profile = {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "Citizen",
    email: user.email ?? null,
    phone: null,
    locality: (user.user_metadata?.locality as string | undefined) ?? null,
    role: "citizen",
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  return { supabase, user, profile: (profile as Profile | null) ?? fallback };
});

/** For pages: redirects to login when the visitor is not authenticated. */
export async function requireUser(nextPath?: string): Promise<SessionContext> {
  const ctx = await getSessionContext();
  if (!ctx) {
    redirect(`/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`);
  }
  return ctx;
}

/** For pages: redirects citizens away from admin-only routes. */
export async function requireAdmin(nextPath?: string): Promise<SessionContext> {
  const ctx = await requireUser(nextPath);
  if (ctx.profile.role !== "admin") {
    redirect("/dashboard?notice=admin-only");
  }
  return ctx;
}

/** For server actions: returns null instead of redirecting when not an admin. */
export async function getAdminContext(): Promise<SessionContext | null> {
  const ctx = await getSessionContext();
  if (!ctx || ctx.profile.role !== "admin") return null;
  return ctx;
}
