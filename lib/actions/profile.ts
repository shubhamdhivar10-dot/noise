"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "../auth";
import { profileSchema, toFieldErrors } from "../validation";
import type { ActionResult, Profile } from "../types";

export async function updateProfileAction(input: {
  fullName: string;
  phone?: string;
  locality?: string;
}): Promise<ActionResult<{ profile: Profile }>> {
  const ctx = await getSessionContext();
  if (!ctx) return { ok: false, error: "Your session has expired. Please sign in again." };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) };
  }

  const { data, error } = await ctx.supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      locality: parsed.data.locality || null,
    })
    .eq("id", ctx.user.id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, error: "We couldn't save your profile. Please try again." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true, data: { profile: data as Profile }, message: "Profile updated successfully." };
}
