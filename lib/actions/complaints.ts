"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "../auth";
import { complaintSchema, toFieldErrors } from "../validation";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, STORAGE_BUCKET } from "../constants";
import type { ActionResult } from "../types";

type ImageKind = { ext: "jpg" | "png" | "webp"; contentType: string };

/** Validates size, declared MIME type and magic bytes so only real images are stored. */
async function inspectImage(file: File): Promise<{ ok: true; kind: ImageKind } | { ok: false; error: string }> {
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: "Image must be 5 MB or smaller." };
  if (file.size === 0) return { ok: false, error: "The selected image is empty." };
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, error: "Only JPG, PNG or WebP images are allowed." };
  }
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (isJpeg) return { ok: true, kind: { ext: "jpg", contentType: "image/jpeg" } };
  if (isPng) return { ok: true, kind: { ext: "png", contentType: "image/png" } };
  if (isWebp) return { ok: true, kind: { ext: "webp", contentType: "image/webp" } };
  return { ok: false, error: "That file does not look like a valid JPG, PNG or WebP image." };
}

export async function createComplaintAction(
  formData: FormData,
): Promise<ActionResult<{ id: string; referenceCode: string }>> {
  const ctx = await getSessionContext();
  if (!ctx) return { ok: false, error: "Please sign in to submit a complaint." };

  const parsed = complaintSchema.safeParse({
    title: formData.get("title") ?? "",
    category: formData.get("category") ?? "",
    locationAddress: formData.get("locationAddress") ?? "",
    latitude: formData.get("latitude") ?? null,
    longitude: formData.get("longitude") ?? null,
    description: formData.get("description") ?? "",
    occurredAt: formData.get("occurredAt") ?? "",
    severity: formData.get("severity") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  // Upload evidence image first (private bucket, owner-scoped folder).
  let imagePath: string | null = null;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const inspection = await inspectImage(file);
    if (!inspection.ok) {
      return { ok: false, error: inspection.error, fieldErrors: { image: inspection.error } };
    }
    const path = `${ctx.user.id}/${crypto.randomUUID()}.${inspection.kind.ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await ctx.supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, buffer, { contentType: inspection.kind.contentType, upsert: false, cacheControl: "3600" });
    if (uploadError) {
      return { ok: false, error: "We couldn't upload your image. Please try a smaller file and retry.", fieldErrors: { image: "Image upload failed." } };
    }
    imagePath = path;
  }

  const { data, error } = await ctx.supabase
    .from("complaints")
    .insert({
      user_id: ctx.user.id,
      title: parsed.data.title,
      category: parsed.data.category,
      location_address: parsed.data.locationAddress,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      description: parsed.data.description,
      occurred_at: new Date(parsed.data.occurredAt).toISOString(),
      severity: parsed.data.severity,
      image_path: imagePath,
    })
    .select("id, reference_code")
    .single();

  if (error || !data) {
    // Roll back the orphaned upload so storage never holds unattached files.
    if (imagePath) {
      await ctx.supabase.storage.from(STORAGE_BUCKET).remove([imagePath]);
    }
    return { ok: false, error: "We couldn't save your complaint. Please try again in a moment." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  return {
    ok: true,
    data: { id: data.id as string, referenceCode: data.reference_code as string },
    message: "Complaint submitted successfully.",
  };
}
