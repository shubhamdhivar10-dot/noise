import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, FileSearch, MapPin, Search, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/form";
import { Pagination } from "@/components/ui/pagination";
import { StatusBadge, SeverityBadge } from "@/components/complaints/status-badge";
import { CategoryIcon, categoryLabel } from "@/components/complaints/category-chip";
import { requireAdmin } from "@/lib/auth";
import { COMPLAINTS_PAGE_SIZE, getAdminComplaints } from "@/lib/queries/complaints";
import {
  COMPLAINT_STATUSES,
  NOISE_CATEGORIES,
  SEVERITIES,
  SEVERITY_META,
  STATUS_META,
} from "@/lib/constants";
import { formatDateTime, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All complaints",
  description: "Search, filter and triage every noise complaint submitted through NoiseWatch.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function param(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

export default async function AdminComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;

  const q = param(params.q);
  const status = param(params.status);
  const category = param(params.category);
  const severity = param(params.severity);
  const from = param(params.from);
  const to = param(params.to);
  const pageParam = Number.parseInt(param(params.page) || "1", 10);
  const page = Number.isFinite(pageParam) ? Math.max(1, pageParam) : 1;

  const hasFilters = Boolean(q || status || category || severity || from || to);

  const { items, total, page: currentPage, pageCount } = await getAdminComplaints(supabase, {
    search: q,
    status,
    category,
    severity,
    from,
    to,
    page,
  });

  function pageHref(target: number) {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (category) sp.set("category", category);
    if (severity) sp.set("severity", severity);
    if (from) sp.set("from", from);
    if (to) sp.set("to", to);
    if (target > 1) sp.set("page", String(target));
    const qs = sp.toString();
    return `/admin/complaints${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-600">Admin console</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            All complaints
          </h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {hasFilters
              ? `${total} ${total === 1 ? "complaint matches" : "complaints match"} your filters.`
              : `${total} ${total === 1 ? "complaint" : "complaints"} submitted across the city.`}
          </p>
        </div>
        <Link href="/admin/map" className={buttonClasses({ variant: "outline", size: "md" })}>
          <MapPin className="h-4 w-4" /> Map view
        </Link>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form
            method="GET"
            action="/admin/complaints"
            className="grid gap-3 lg:grid-cols-[1.4fr_1fr_170px_150px_150px_150px_auto] lg:items-end"
          >
            <div>
              <Label htmlFor="q">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <Input
                  id="q"
                  name="q"
                  defaultValue={q}
                  placeholder="Reference ID, title, location, description"
                  className="pl-9"
                />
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
              <Label htmlFor="category">Category</Label>
              <Select id="category" name="category" defaultValue={category}>
                <option value="">All sources</option>
                {NOISE_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {categoryLabel(value)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="severity">Severity</Label>
              <Select id="severity" name="severity" defaultValue={severity}>
                <option value="">Any</option>
                {SEVERITIES.map((value) => (
                  <option key={value} value={value}>
                    {SEVERITY_META[value].label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="from">From</Label>
              <Input id="from" name="from" type="date" defaultValue={from} />
            </div>
            <div>
              <Label htmlFor="to">To</Label>
              <Input id="to" name="to" type="date" defaultValue={to} />
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" className={buttonClasses({ variant: "primary", size: "md" })}>
                <Search className="h-4 w-4" /> Filter
              </button>
              {hasFilters ? (
                <Link href="/admin/complaints" className={buttonClasses({ variant: "ghost", size: "md" })}>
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
          title={hasFilters ? "No complaints match these filters" : "No complaints submitted yet"}
          description={
            hasFilters
              ? "Try broadening your date range, clearing the search term, or resetting the status and category filters."
              : "Citizen submissions will appear here as soon as they arrive. The landing page lets anyone report noise right away."
          }
          action={
            hasFilters ? (
              <Link href="/admin/complaints" className={buttonClasses({ variant: "outline", size: "sm" })}>
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <ul className="divide-y divide-navy-100">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/admin/complaints/${item.id}`}
                      className="flex flex-wrap items-start gap-4 px-5 py-4 transition hover:bg-navy-50/60 sm:px-6"
                    >
                      <CategoryIcon category={item.category} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-navy-900">{item.title}</p>
                          <SeverityBadge severity={item.severity} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-navy-500">{item.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-navy-400">
                          <span className="font-mono font-semibold text-teal-700">{item.reference_code}</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {item.location_address}
                          </span>
                          <span>Submitted {formatDateTime(item.created_at)}</span>
                          <span>· {timeAgo(item.created_at)}</span>
                          {item.profiles?.full_name ? <span>· By {item.profiles.full_name}</span> : null}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-[11px] font-medium text-navy-400">{categoryLabel(item.category)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-navy-500">
              Showing{" "}
              <span className="font-semibold text-navy-800">
                {(currentPage - 1) * COMPLAINTS_PAGE_SIZE + 1}–{Math.min(currentPage * COMPLAINTS_PAGE_SIZE, total)}
              </span>{" "}
              of <span className="font-semibold text-navy-800">{total}</span> complaints
            </p>
            <Pagination page={currentPage} pageCount={pageCount} makeHref={pageHref} />
          </div>
        </>
      )}
    </div>
  );
}
