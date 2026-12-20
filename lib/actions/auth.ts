"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "../supabase/server";
import { loginSchema, registerSchema, toFieldErrors } from "../validation";
import { safeRedirectPath } from "../utils";
import type { ActionResult } from "../types";

const NOT_CONFIGURED = "NoiseWatch is not connected to Supabase yet. Add your project credentials in Settings and try again.";

function friendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "Incorrect email or password. Please try again.";
  if (lower.includes("email not confirmed")) return "Please confirm your email address using the link we sent you, then sign in.";
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) return "Too many attempts. Please wait a moment and try again.";
  if (lower.includes("weak") || lower.includes("password")) return "That password is not strong enough. Use at least 8 characters with a letter and a number.";
  return "We couldn't complete that request. Please try again.";
}

export async function signInAction(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error), error: "Please fix the highlighted fields." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };

  revalidatePath("/", "layout");
  return { ok: true, data: { redirectTo: safeRedirectPath(input.next, "/dashboard") } };
}

export async function signUpAction(input: {
  fullName: string;
  email: string;
  locality?: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, fieldErrors: toFieldErrors(parsed.error), error: "Please fix the highlighted fields." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        locality: parsed.data.locality || null,
      },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });
  if (error) return { ok: false, error: friendlyAuthError(error.message) };

  // When email confirmation is enabled Supabase returns a user without a session.
  if (!data.session) {
    return {
      ok: true,
      data: { redirectTo: `/login?registered=1&email=${encodeURIComponent(parsed.data.email)}` },
      message: "Account created. Check your inbox to confirm your email, then sign in.",
    };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: { redirectTo: "/dashboard" }, message: "Welcome to NoiseWatch!" };
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
