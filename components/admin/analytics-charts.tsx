"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_META, COMPLAINT_STATUSES, NOISE_CATEGORIES, SEVERITIES, STATUS_META, SEVERITY_META } from "@/lib/constants";
import type { StatsPayload } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  submitted: "#4972a1",
  under_review: "#d97706",
  in_progress: "#0d9488",
  resolved: "#059669",
  rejected: "#e11d48",
};

const CATEGORY_COLORS = ["#081628", "#365986", "#0d9488", "#14b8a6", "#f59e0b", "#64748b"];

function tooltipStyle() {
  return {
    borderRadius: 12,
    border: "1px solid #dbe4f0",
    boxShadow: "0 12px 30px -18px rgba(8,22,40,0.45)",
    fontSize: 12,
  } as const;
}

/** Status donut — complaints distributed across the five workflow states. */
export function StatusDonutChart({ stats }: { stats: StatsPayload }) {
  const data = useMemo(
    () =>
      COMPLAINT_STATUSES.map((status) => ({
        name: STATUS_META[status].label,
        value: stats.by_status[status] ?? 0,
        status,
      })).filter((item) => item.value > 0),
    [stats],
  );

  if (data.length === 0) {
    return <ChartEmpty label="No complaints yet — status data will appear here." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={88} paddingAngle={3} stroke="none">
            {data.map((entry) => (
              <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#0d9488"} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle()} />
          <Legend verticalAlign="bottom" iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-navy-600">{value}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Category bar chart — which noise sources generate the most complaints. */
export function CategoryBarChart({ stats }: { stats: StatsPayload }) {
  const data = useMemo(
    () =>
      NOISE_CATEGORIES.map((category) => ({
        name: CATEGORY_META[category].label.split(" ")[0],
        fullName: CATEGORY_META[category].label,
        count: stats.by_category[category] ?? 0,
      })),
    [stats],
  );

  if (data.every((item) => item.count === 0)) {
    return <ChartEmpty label="No category data yet." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4ecf6" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={{ stroke: "#e4ecf6" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle()} formatter={(value) => [String(value), "Complaints"]} />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.fullName} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Monthly trend — submissions over the last 6 months. */
export function MonthlyTrendChart({ stats }: { stats: StatsPayload }) {
  const data = useMemo(
    () =>
      stats.monthly.map((entry) => {
        const parsed = new Date(`${entry.month}-01T00:00:00`);
        return {
          month: Number.isNaN(parsed.getTime())
            ? entry.month
            : parsed.toLocaleDateString("en-US", { month: "short" }),
          count: entry.count,
        };
      }),
    [stats],
  );

  if (data.length === 0) {
    return <ChartEmpty label="Monthly trend will appear once complaints exist." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="nw-trend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d9488" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#0d9488" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4ecf6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={{ stroke: "#e4ecf6" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle()} formatter={(value) => [String(value), "Complaints"]} />
          <Area type="monotone" dataKey="count" stroke="#0d9488" strokeWidth={2.5} fill="url(#nw-trend)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Severity distribution — horizontal bars. */
export function SeverityBarChart({ stats }: { stats: StatsPayload }) {
  const data = useMemo(
    () =>
      SEVERITIES.map((severity) => ({
        name: SEVERITY_META[severity].label,
        count: stats.by_severity[severity] ?? 0,
      })),
    [stats],
  );

  if (data.every((item) => item.count === 0)) {
    return <ChartEmpty label="No severity data yet." />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4ecf6" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={{ stroke: "#e4ecf6" }} />
          <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11, fill: "#6c93bd" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle()} formatter={(value) => [String(value), "Complaints"]} />
          <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={18}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={["#94a3b8", "#f59e0b", "#f43f5e", "#be123c"][index] ?? "#0d9488"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChartEmpty({ label }: { label: string }) {
  return (
    <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50/40 px-6 text-center text-sm text-navy-400">
      {label}
    </div>
  );
}
