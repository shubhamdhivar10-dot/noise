import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSearch,
  MapPin,
  Plus,
  ShieldAlert,
  UserRound,
  Wrench,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { CategoryIcon } from "@/components/complaints/category-chip";
import { SeverityBadge, StatusBadge } from "@/components/complaints/status-badge";
import { requireUser } from "@/lib/auth";
import { STATUS_META, type ComplaintStatus } from "@/lib/constants";
import { getCitizenComplaints, getCitizenStatusCounts } from "@/lib/queries/complaints";
import { formatDateTime, greetingForNow, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Citizen dashboard",
  description: "Overview of your NoiseWatch complaints and their current status.",
};

export default async function CitizenDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { supabase, user, profile } = await requireUser("/dashboard");
  const params = await searchParams;

  const [{ counts, total }, recent] = await Promise.all([
    getCitizenStatusCounts(supabase, user.id),
    getCitizenComplaints(supabase, user.id),
  ]);

  const pending = counts.submitted + counts.under_review;
  const resolved = counts.resolved;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const latest = recent.slice(0, 5);

  const statusOrder: ComplaintStatus[] = ["submitted", "under_review", "in_progress", "resolved", "rejected"];

  return (
    <div className="space-y-6">
      {params.notice === "admin-only" ? (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>The admin console is reserved for NoiseWatch administrators. You can keep tracking your own complaints here.</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-600">{greetingForNow()}{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">My dashboard</h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {total > 0
              ? `You've reported ${total} noise ${total === 1 ? "issue" : "issues"} so far. Here's where each one stands.`
              : "No noise complaints yet. When something disturbs your peace, report it in under a minute."}
          </p>
        </div>
        <Link href="/report" className={buttonClasses({ size: "md", className: "shrink-0" })}>
          <Plus className="h-4 w-4" /> Report noise
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total complaints" value={total} hint="All complaints you have submitted" icon={ClipboardList} tone="navy" />
        <StatCard label="Pending" value={pending} hint="Submitted or under review" icon={Clock} tone="amber" />
        <StatCard label="In progress" value={counts.in_progress} hint="Authorities are acting on it" icon={Wrench} tone="teal" />
        <StatCard label="Resolved" value={resolved} hint={`${resolutionRate}% resolution rate`} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent complaints</CardTitle>
              <CardDescription>Your latest submissions and their status.</CardDescription>
            </div>
            {total > 0 ? (
              <Link href="/dashboard/complaints" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </CardHeader>
          <CardContent>
            {latest.length === 0 ? (
              <EmptyState
                icon={FileSearch}
                title="No complaints yet"
                description="Report excess noise from construction, traffic, loudspeakers or events and track how authorities respond."
                action={
                  <Link href="/report" className={buttonClasses({ size: "sm" })}>
                    <Plus className="h-4 w-4" /> Report noise pollution
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-navy-100">
                {latest.map((complaint) => (
                  <li key={complaint.id}>
                    <Link
                      href={`/dashboard/complaints/${complaint.id}`}
                      className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-navy-50/70"
                    >
                      <CategoryIcon category={complaint.category} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-navy-900">{complaint.title}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-navy-400">
                          <span className="font-mono font-medium text-navy-500">{complaint.reference_code}</span>
                          <span>·</span>
                          <span>{timeAgo(complaint.created_at)}</span>
                        </p>
                      </div>
                      <div className="hidden items-center gap-2 sm:flex">
                        <SeverityBadge severity={complaint.severity} />
                        <StatusBadge status={complaint.status} />
                      </div>
                      <StatusBadge status={complaint.status} className="sm:hidden" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status breakdown</CardTitle>
              <CardDescription>Across all of your complaints.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {statusOrder.map((status) => {
                const meta = STATUS_META[status];
                const value = counts[status];
                const percent = total > 0 ? Math.round((value / total) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-navy-700">{meta.label}</span>
                      <span className="font-semibold text-navy-900">{value}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-navy-100">
                      <div
                        className={
                          status === "resolved"
                            ? "h-full rounded-full bg-emerald-500"
                            : status === "rejected"
                              ? "h-full rounded-full bg-rose-500"
                              : status === "in_progress"
                                ? "h-full rounded-full bg-teal-500"
                                : status === "under_review"
                                  ? "h-full rounded-full bg-amber-500"
                                  : "h-full rounded-full bg-navy-500"
                        }
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
              <CardDescription>Shortcuts to manage your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/report" className="flex items-center gap-3 rounded-xl border border-navy-100 p-3 transition hover:border-teal-300 hover:bg-teal-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Plus className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900">Report a new noise issue</p>
                  <p className="text-xs text-navy-400">Form, map pin and photo upload</p>
                </div>
              </Link>
              <Link href="/dashboard/complaints" className="flex items-center gap-3 rounded-xl border border-navy-100 p-3 transition hover:border-teal-300 hover:bg-teal-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-700"><ClipboardList className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900">Complaint history</p>
                  <p className="text-xs text-navy-400">Search and filter every complaint</p>
                </div>
              </Link>
              <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-xl border border-navy-100 p-3 transition hover:border-teal-300 hover:bg-teal-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-700"><UserRound className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900">Edit profile</p>
                  <p className="text-xs text-navy-400">Update contact details and locality</p>
                </div>
              </Link>
              {profile.locality ? (
                <p className="flex items-center gap-1.5 pt-1 text-xs text-navy-400">
                  <MapPin className="h-3.5 w-3.5" /> Reporting from {profile.locality}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      {latest[0] ? (
        <p className="text-xs text-navy-400">
          Last submitted {formatDateTime(latest[0].created_at)}.
        </p>
      ) : null}
    </div>
  );
}
