import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, FileSearch, Plus, Search, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/form";
import { Pagination } from "@/components/ui/pagination";
import { CategoryIcon, categoryLabel } from "@/components/complaints/category-chip";
import { SeverityBadge, StatusBadge } from "@/components/complaints/status-badge";
import { requireUser } from "@/lib/auth";
import {
  CATEGORY_META,
  COMPLAINT_STATUSES,
  NOISE_CATEGORIES,
  STATUS_META,
  type NoiseCategory,
} from "@/lib/constants";
import { COMPLAINTS_PAGE_SIZE, getCitizenComplaints } from "@/lib/queries/complaints";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My complaints",
  description: "Search, filter and track every noise complaint you have submitted.",
};

type SearchParams = { q?: string; status?: string; category?: string; page?: string };

function buildQuery(params: SearchParams, page: number) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  if (params.category) query.set("category", params.category);
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return qs ? `/dashboard/complaints?${qs}` : "/dashboard/complaints";
}

export default async function ComplaintsHistoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { supabase, user } = await requireUser("/dashboard/complaints");
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const status = params.status ?? "";
  const category = params.category ?? "";
  const hasFilters = Boolean(q || status || category);

  const all = await getCitizenComplaints(supabase, user.id, {
    search: q,
    status,
    category,
  });

  const pageCount = Math.max(1, Math.ceil(all.length / COMPLAINTS_PAGE_SIZE));
  const page = Math.min(Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1), pageCount);
  const items = all.slice((page - 1) * COMPLAINTS_PAGE_SIZE, page * COMPLAINTS_PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-600">Citizen portal</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">My complaints</h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {hasFilters
              ? `${all.length} ${all.length === 1 ? "complaint matches" : "complaints match"} your filters.`
              : `${all.length} ${all.length === 1 ? "complaint" : "complaints"} in total. Open one to see its full timeline.`}
          </p>
        </div>
        <Link href="/report" className={buttonClasses({ size: "md", className: "shrink-0" })}>
          <Plus className="h-4 w-4" /> Report noise
        </Link>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form method="GET" action="/dashboard/complaints" className="grid gap-3 sm:grid-cols-[1fr_180px_180px_auto] sm:items-end">
            <div>
              <Label htmlFor="q">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <Input id="q" name="q" defaultValue={q} placeholder="Title, reference ID or location" className="pl-9" />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={status}>
                <option value="">All statuses</option>
                {COMPLAINT_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_META[value].label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="category">Noise source</Label>
              <Select id="category" name="category" defaultValue={category}>
                <option value="">All sources</option>
                {NOISE_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {categoryLabel(value)}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" className={buttonClasses({ variant: "primary", size: "md" })}>
                <Search className="h-4 w-4" /> Filter
              </button>
              {hasFilters ? (
                <Link href="/dashboard/complaints" className={buttonClasses({ variant: "ghost", size: "md" })}>
                  <X className="h-4 w-4" /> Clear
                </Link>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <EmptyState
          icon={hasFilters ? FileSearch : ClipboardList}
          title={hasFilters ? "No complaints match these filters" : "You haven't reported any noise yet"}
          description={
            hasFilters
              ? "Try a different keyword, status or noise source, or clear the filters to see your full history."
              : "Loud construction, late-night loudspeakers, unruly events — report it and follow the response from authorities."
          }
          action={
            hasFilters ? (
              <Link href="/dashboard/complaints" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Clear filters
              </Link>
            ) : (
              <Link href="/report" className={buttonClasses({ size: "sm" })}>
                <Plus className="h-4 w-4" /> Report noise pollution
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((complaint) => {
            const categoryMeta = CATEGORY_META[complaint.category as NoiseCategory];
            return (
              <Link
                key={complaint.id}
                href={`/dashboard/complaints/${complaint.id}`}
                className="group block rounded-2xl border border-navy-100 bg-white p-4 shadow-[0_10px_30px_-24px_rgba(8,22,40,0.35)] transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-[0_16px_40px_-24px_rgba(13,148,136,0.4)] sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <CategoryIcon category={complaint.category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-teal-700">{complaint.reference_code}</span>
                      <StatusBadge status={complaint.status} />
                      <SeverityBadge severity={complaint.severity} />
                    </div>
                    <h2 className="mt-1.5 truncate font-display text-base font-bold text-navy-950 group-hover:text-teal-800">
                      {complaint.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-navy-500">{complaint.description}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-navy-400">
                      <span>{categoryMeta.label}</span>
                      <span className="truncate">{[complaint.location_address].filter(Boolean).join(", ")}</span>
                      <span>Submitted {formatDateTime(complaint.created_at)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <Pagination page={page} pageCount={pageCount} makeHref={(next) => buildQuery({ q, status, category }, next)} />
    </div>
  );
}
