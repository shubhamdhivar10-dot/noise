import { Activity, CheckCircle2, Clock3, Inbox, TrendingUp } from "lucide-react";
import { CATEGORY_META, NOISE_CATEGORIES, type ComplaintStatus } from "@/lib/constants";
import { formatDuration } from "@/lib/utils";
import type { StatsPayload } from "@/lib/types";
import { SectionHeading } from "./section-heading";

const ACTIVE_STATUSES: ComplaintStatus[] = ["submitted", "under_review", "in_progress"];

function monthLabel(month: string) {
  const [year, mon] = month.split("-").map(Number);
  if (!year || !mon) return month;
  return new Date(year, mon - 1, 1).toLocaleDateString("en-US", { month: "short" });
}

export function StatsSection({ stats, configured }: { stats: StatsPayload | null; configured: boolean }) {
  const live = configured && stats !== null;

  const total = stats?.total ?? 0;
  const resolved = stats?.by_status.resolved ?? 0;
  const activeCount = stats ? ACTIVE_STATUSES.reduce((sum, status) => sum + (stats.by_status[status] ?? 0), 0) : 0;
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const cards = [
    {
      icon: Inbox,
      label: "Complaints reported",
      value: live ? String(total) : "—",
      hint: live ? "Total submitted through NoiseWatch" : "Awaiting database connection",
      accent: "bg-navy-900 text-teal-300",
    },
    {
      icon: Activity,
      label: "Active right now",
      value: live ? String(activeCount) : "—",
      hint: live ? "Submitted, under review or in progress" : "Awaiting database connection",
      accent: "bg-sky-500/10 text-sky-600",
    },
    {
      icon: CheckCircle2,
      label: "Resolved",
      value: live ? String(resolved) : "—",
      hint: live ? `${resolutionRate}% resolution rate` : "Awaiting database connection",
      accent: "bg-emerald-500/10 text-emerald-600",
    },
    {
      icon: Clock3,
      label: "Avg. resolution time",
      value: live && stats?.avg_resolution_hours !== null && stats?.avg_resolution_hours !== undefined
        ? formatDuration(stats.avg_resolution_hours)
        : "—",
      hint: live ? "Across resolved complaints" : "Awaiting database connection",
      accent: "bg-amber-500/10 text-amber-600",
    },
  ];

  const monthly = stats?.monthly ?? [];
  const maxMonth = Math.max(1, ...monthly.map((item) => item.count));
  const totalByCategory = stats ? Math.max(1, NOISE_CATEGORIES.reduce((sum, c) => sum + (stats.by_category[c] ?? 0), 0)) : 1;

  return (
    <section id="statistics" className="scroll-mt-24 bg-navy-50/60 py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Live complaint statistics"
          title="Real numbers from the NoiseWatch database"
          description="Every value below is aggregated live from the complaints table — no hard-coded figures. Personal details are never exposed publicly."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon: Icon, label, value, hint, accent }) => (
            <div
              key={label}
              className="rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
                {live && total > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                    <TrendingUp className="h-3 w-3" /> live
                  </span>
                ) : null}
              </div>
              <p className="mt-5 font-display text-3xl font-extrabold tracking-tight text-navy-900">{value}</p>
              <p className="mt-1 text-sm font-semibold text-navy-700">{label}</p>
              <p className="mt-1 text-xs text-navy-400">{hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] sm:p-8 lg:col-span-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-navy-900">Complaints per month</h3>
                <p className="mt-0.5 text-xs text-navy-400">Monthly submission volume from the database</p>
              </div>
            </div>

            {live && monthly.length > 0 ? (
              <div className="mt-8">
                <div className="flex h-48 items-end gap-3 sm:gap-4">
                  {monthly.map((item) => (
                    <div key={item.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-xs font-semibold text-navy-600">{item.count}</span>
                      <div
                        className="w-full max-w-[52px] rounded-t-xl bg-gradient-to-t from-teal-600 to-teal-300 transition-all duration-500"
                        style={{ height: `${Math.max(6, Math.round((item.count / maxMonth) * 100))}%` }}
                        role="img"
                        aria-label={`${monthLabel(item.month)}: ${item.count} complaints`}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-3 border-t border-navy-100 pt-2 sm:gap-4">
                  {monthly.map((item) => (
                    <span key={item.month} className="flex-1 text-center text-[11px] font-medium text-navy-400">
                      {monthLabel(item.month)}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-8 flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 text-center">
                <p className="text-sm font-semibold text-navy-600">
                  {configured ? "No complaints recorded yet" : "No live data available yet"}
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-navy-400">
                  {configured
                    ? "Monthly trends will appear here as soon as the first complaint is submitted."
                    : "Monthly trends appear here once the database connection is configured and complaints exist."}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] sm:p-8 lg:col-span-2">
            <h3 className="font-display text-lg font-bold text-navy-900">By noise source</h3>
            <p className="mt-0.5 text-xs text-navy-400">Share of reported complaints per category</p>

            <ul className="mt-6 space-y-4">
              {NOISE_CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const count = stats?.by_category[category] ?? 0;
                const pct = live && total > 0 ? Math.round((count / totalByCategory) * 100) : 0;
                const Icon = meta.icon;
                return (
                  <li key={category}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-navy-700">
                        <Icon className="h-4 w-4 text-teal-600" /> {meta.label}
                      </span>
                      <span className="font-semibold text-navy-900">{live ? count : "—"}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
