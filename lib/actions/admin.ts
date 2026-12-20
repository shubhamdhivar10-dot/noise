"use server";

import { revalidatePath } from "next/cache";
import { getAdminContext } from "../auth";
import { statusUpdateSchema, toFieldErrors } from "../validation";
import type { ComplaintStatus } from "../constants";
import type { ActionResult } from "../types";

const NOT_AUTHORIZED = "You don't have permission to perform this action.";

export async function updateComplaintStatusAction(input: {
  complaintId: string;
  status: string;
  note?: string;
  response?: string;
}): Promise<ActionResult<{ status: ComplaintStatus }>> {
  const ctx = await getAdminContext();
  if (!ctx) return { ok: false, error: NOT_AUTHORIZED };

  const parsed = statusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) };
  }
  const { complaintId, status, note, response } = parsed.data;
  if (!note && !response && status === "") {
    return { ok: false, error: "Nothing to update." };
  }

  const { error } = await ctx.supabase.rpc("admin_update_complaint", {
    p_complaint_id: complaintId,
    p_status: status,
    p_note: note || null,
    p_response: response || null,
  });

  if (error) {
    if (error.code === "42501") return { ok: false, error: NOT_AUTHORIZED };
    if (error.code === "P0002") return { ok: false, error: "This complaint no longer exists." };
    return { ok: false, error: "We couldn't update the complaint. Please try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/complaints");
  revalidatePath(`/admin/complaints/${complaintId}`);
  revalidatePath("/admin/map");
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/complaints/${complaintId}`);
  revalidatePath("/");

  return { ok: true, data: { status }, message: "Complaint updated successfully." };
}
