import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  ShieldCheck,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  CategoryBarChart,
  MonthlyTrendChart,
  SeverityBarChart,
  StatusDonutChart,
} from "@/components/admin/analytics-charts";
import { StatusBadge } from "@/components/complaints/status-badge";
import { CategoryIcon, categoryLabel } from "@/components/complaints/category-chip";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/lib/queries/stats";
import { getRecentComplaints } from "@/lib/queries/complaints";
import { NOISE_CATEGORIES, type NoiseCategory } from "@/lib/constants";
import { formatDuration, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Monitor noise complaints, workload and resolution performance across the city.",
};

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();
  const [stats, recent] = await Promise.all([getAdminStats(supabase), getRecentComplaints(supabase, 6)]);

  const pending = (stats?.by_status.submitted ?? 0) + (stats?.by_status.under_review ?? 0);
  const active = stats?.by_status.in_progress ?? 0;
  const resolved = stats?.by_status.resolved ?? 0;

  const topCategory = stats
    ? NOISE_CATEGORIES.reduce<NoiseCategory>(
        (best, category) =>
          (stats.by_category[category] ?? 0) > (stats.by_category[best] ?? 0) ? category : best,
        "other",
      )
    : null;
  const topCategoryCount = stats && topCategory ? stats.by_category[topCategory] ?? 0 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            Admin overview
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            Live operational picture across every complaint submitted to NoiseWatch.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/complaints" className={buttonClasses({ variant: "primary", size: "sm" })}>
            <ClipboardList className="h-4 w-4" /> All complaints
          </Link>
          <Link href="/admin/map" className={buttonClasses({ variant: "outline", size: "sm" })}>
            <MapPin className="h-4 w-4" /> Map view
          </Link>
        </div>
      </div>

      {stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total complaints" value={stats.total} hint="All time" icon={ClipboardList} tone="navy" />
          <StatCard label="Pending" value={pending} hint="Submitted or under review" icon={Clock} tone="amber" />
          <StatCard label="In progress" value={active} hint="Field action underway" icon={Activity} tone="teal" />
          <StatCard label="Resolved" value={resolved} hint="Closed with a fix" icon={CheckCircle2} tone="emerald" />
          <StatCard
            label="Avg. resolution"
            value={formatDuration(stats.avg_resolution_hours)}
            hint="Submission to resolution"
            icon={Timer}
            tone="sky"
          />
        </div>
      ) : (
        <Card>
          <CardContent className="flex items-center gap-3 text-sm text-rose-700">
            <TriangleAlert className="h-5 w-5 shrink-0" />
            Analytics could not be loaded from Supabase. Check the connection and refresh.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Status distribution</CardTitle>
              <CardDescription>Where complaints currently sit in the workflow</CardDescription>
            </div>
          </CardHeader>
          <CardContent>{stats ? <StatusDonutChart stats={stats} /> : null}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Noise source mix</CardTitle>
              <CardDescription>
                {topCategory ? `Most reported: ${categoryLabel(topCategory)} (${topCategoryCount})` : "Complaints by category"}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>{stats ? <CategoryBarChart stats={stats} /> : null}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Submissions over time</CardTitle>
              <CardDescription>Monthly complaint volume, last six months</CardDescription>
            </div>
          </CardHeader>
          <CardContent>{stats ? <MonthlyTrendChart stats={stats} /> : null}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Severity mix</CardTitle>
              <CardDescription>How disruptive citizens rated each incident</CardDescription>
            </div>
          </CardHeader>
          <CardContent>{stats ? <SeverityBarChart stats={stats} /> : null}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent complaints</CardTitle>
            <CardDescription>The latest submissions from citizens</CardDescription>
          </div>
          <Link
            href="/admin/complaints"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {recent.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={ShieldCheck}
                title="No complaints submitted yet"
                description="Once citizens start reporting noise, their complaints will show up here for triage."
              />
            </div>
          ) : (
            <ul className="divide-y divide-navy-100">
              {recent.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/complaints/${item.id}`}
                    className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-navy-50/60 sm:px-6"
                  >
                    <CategoryIcon category={item.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy-900">{item.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-navy-400">
                        <span className="font-mono font-semibold text-teal-700">{item.reference_code}</span>
                        <span aria-hidden>·</span>
                        <span>{item.location_address}</span>
                        <span aria-hidden>·</span>
                        <span>{timeAgo(item.created_at)}</span>
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
