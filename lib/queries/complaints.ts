import type { SupabaseClient } from "@supabase/supabase-js";
import {
  COMPLAINT_STATUSES,
  NOISE_CATEGORIES,
  SEVERITIES,
  STORAGE_BUCKET,
  type ComplaintStatus,
  type NoiseCategory,
  type Severity,
} from "../constants";
import { isUuid, sanitizeSearchTerm } from "../utils";
import type {
  Complaint,
  ComplaintDetail,
  ComplaintListItem,
  MapComplaint,
  StatsPayload,
} from "../types";

export const COMPLAINTS_PAGE_SIZE = 8;

export interface ComplaintFilters {
  search?: string;
  status?: string;
  category?: string;
  severity?: string;
  from?: string;
  to?: string;
  page?: number;
}

function isStatus(value?: string): value is ComplaintStatus {
  return !!value && (COMPLAINT_STATUSES as readonly string[]).includes(value);
}
function isCategory(value?: string): value is NoiseCategory {
  return !!value && (NOISE_CATEGORIES as readonly string[]).includes(value);
}
function isSeverity(value?: string): value is Severity {
  return !!value && (SEVERITIES as readonly string[]).includes(value);
}

function isValidDate(value?: string): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function applySearch<T extends { or: (filters: string) => T }>(query: T, rawSearch?: string): T {
  const term = sanitizeSearchTerm(rawSearch ?? "");
  if (!term) return query;
  const pattern = `%${term}%`;
  return query.or(
    [`title.ilike.${pattern}`, `description.ilike.${pattern}`, `reference_code.ilike.${pattern}`, `location_address.ilike.${pattern}`].join(","),
  );
}

/** Complaints belonging to one citizen (RLS also enforces ownership). */
export async function getCitizenComplaints(
  supabase: SupabaseClient,
  userId: string,
  filters: ComplaintFilters = {},
): Promise<Complaint[]> {
  let query = supabase
    .from("complaints")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (isStatus(filters.status)) query = query.eq("status", filters.status);
  if (isCategory(filters.category)) query = query.eq("category", filters.category);
  query = applySearch(query, filters.search);

  const { data, error } = await query;
  if (error) return [];
  return (data ?? []) as Complaint[];
}

/** Status counts for one citizen's dashboard cards. */
export async function getCitizenStatusCounts(supabase: SupabaseClient, userId: string) {
  const counts: Record<ComplaintStatus, number> = {
    submitted: 0,
    under_review: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };
  const { data, error } = await supabase.from("complaints").select("status").eq("user_id", userId);
  if (error || !data) return { counts, total: 0 };
  for (const row of data as { status: ComplaintStatus }[]) {
    if (row.status in counts) counts[row.status] += 1;
  }
  return { counts, total: data.length };
}

/** Paginated, filterable complaint list for administrators. */
export async function getAdminComplaints(
  supabase: SupabaseClient,
  filters: ComplaintFilters = {},
): Promise<{ items: ComplaintListItem[]; total: number; page: number; pageCount: number }> {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const from = (page - 1) * COMPLAINTS_PAGE_SIZE;
  const to = from + COMPLAINTS_PAGE_SIZE - 1;

  let query = supabase
    .from("complaints")
    .select("*, profiles(full_name, email)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (isStatus(filters.status)) query = query.eq("status", filters.status);
  if (isCategory(filters.category)) query = query.eq("category", filters.category);
  if (isSeverity(filters.severity)) query = query.eq("severity", filters.severity);
  if (isValidDate(filters.from)) query = query.gte("created_at", `${filters.from}T00:00:00`);
  if (isValidDate(filters.to)) query = query.lte("created_at", `${filters.to}T23:59:59.999`);
  query = applySearch(query, filters.search);

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0, page: 1, pageCount: 0 };

  const total = count ?? 0;
  return {
    items: (data ?? []) as unknown as ComplaintListItem[],
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / COMPLAINTS_PAGE_SIZE)),
  };
}

export async function getRecentComplaints(supabase: SupabaseClient, limit = 6): Promise<ComplaintListItem[]> {
  const { data, error } = await supabase
    .from("complaints")
    .select("*, profiles(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as unknown as ComplaintListItem[];
}

/** Full complaint detail with status history and official responses. */
export async function getComplaintById(supabase: SupabaseClient, id: string): Promise<ComplaintDetail | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await supabase
    .from("complaints")
    .select(
      "*, profiles(full_name, email, locality), complaint_status_history(id, complaint_id, status, note, changed_by, created_at), admin_responses(id, complaint_id, admin_id, message, created_at)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;

  const detail = data as unknown as ComplaintDetail;
  detail.complaint_status_history = [...(detail.complaint_status_history ?? [])].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  );
  detail.admin_responses = [...(detail.admin_responses ?? [])].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  );
  return detail;
}

/** Complaints with pinned coordinates for the admin map (no citizen data). */
export async function getMappableComplaints(supabase: SupabaseClient, status?: string): Promise<MapComplaint[]> {
  let query = supabase
    .from("complaints")
    .select("id, reference_code, title, category, status, severity, location_address, latitude, longitude, created_at")
    .not("latitude", "is", null)
    .not("longitude", "is", null)
    .order("created_at", { ascending: false })
    .limit(500);
  if (isStatus(status)) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return [];
  return (data ?? []) as MapComplaint[];
}

/** Creates short-lived signed URLs for private storage objects. */
export async function getSignedImageUrls(
  supabase: SupabaseClient,
  paths: Array<string | null | undefined>,
  expiresIn = 3600,
): Promise<Record<string, string>> {
  const unique = Array.from(new Set(paths.filter((p): p is string => Boolean(p))));
  if (unique.length === 0) return {};
  const { data, error } = await supabase.storage.from(STORAGE_BUCKET).createSignedUrls(unique, expiresIn);
  if (error || !data) return {};
  const map: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) map[item.path] = item.signedUrl;
  }
  return map;
}

/** Total complaint count (admin only via RLS) used for profile facts. */
export async function getCitizenComplaintTotal(supabase: SupabaseClient, userId: string): Promise<number> {
  const { count, error } = await supabase
    .from("complaints")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) return 0;
  return count ?? 0;
}

export type { StatsPayload };
