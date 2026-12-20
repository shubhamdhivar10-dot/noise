import type { SupabaseClient } from "@supabase/supabase-js";
import {
  COMPLAINT_STATUSES,
  NOISE_CATEGORIES,
  SEVERITIES,
  type ComplaintStatus,
  type NoiseCategory,
  type Severity,
} from "../constants";
import type { StatsPayload } from "../types";

function normalizeStats(raw: unknown): StatsPayload {
  const value = (raw ?? {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

  const by_status = {} as Record<ComplaintStatus, number>;
  for (const status of COMPLAINT_STATUSES) by_status[status] = num((value.by_status as Record<string, unknown> | undefined)?.[status]);

  const by_category = {} as Record<NoiseCategory, number>;
  for (const category of NOISE_CATEGORIES) by_category[category] = num((value.by_category as Record<string, unknown> | undefined)?.[category]);

  const by_severity = {} as Record<Severity, number>;
  for (const severity of SEVERITIES) by_severity[severity] = num((value.by_severity as Record<string, unknown> | undefined)?.[severity]);

  const monthlyRaw = Array.isArray(value.monthly) ? value.monthly : [];
  const monthly = monthlyRaw
    .map((entry) => {
      const item = (entry ?? {}) as Record<string, unknown>;
      return { month: String(item.month ?? ""), count: num(item.count) };
    })
    .filter((item) => item.month);

  const avg = value.avg_resolution_hours;
  const avg_resolution_hours = avg === null || avg === undefined ? null : Number.isFinite(Number(avg)) ? Number(avg) : null;

  return { total: num(value.total), by_status, by_category, by_severity, avg_resolution_hours, monthly };
}

/** Public, aggregate-only statistics (no personal data) for the landing page. */
export async function getPublicStats(supabase: SupabaseClient): Promise<StatsPayload | null> {
  const { data, error } = await supabase.rpc("public_stats");
  if (error || data === null || data === undefined) return null;
  return normalizeStats(data);
}

/** Full statistics for administrators; the RPC itself enforces admin membership. */
export async function getAdminStats(supabase: SupabaseClient): Promise<StatsPayload | null> {
  const { data, error } = await supabase.rpc("admin_stats");
  if (error || data === null || data === undefined) return null;
  return normalizeStats(data);
}

export function countByStatus(stats: StatsPayload | null, statuses: ComplaintStatus[]) {
  if (!stats) return 0;
  return statuses.reduce((sum, status) => sum + (stats.by_status[status] ?? 0), 0);
}
