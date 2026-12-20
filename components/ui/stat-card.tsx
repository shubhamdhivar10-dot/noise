import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ICON_TONES: Record<BadgeTone, string> = {
  navy: "bg-navy-50 text-navy-700",
  teal: "bg-teal-50 text-teal-700",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
  slate: "bg-slate-100 text-slate-600",
  sky: "bg-sky-50 text-sky-700",
};

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: BadgeTone;
  className?: string;
}

export function StatCard({ label, value, hint, icon: Icon, tone = "teal", className }: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_-22px_rgba(8,22,40,0.35)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">{label}</p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy-900">{value}</p>
          {hint ? <p className="mt-1.5 text-xs text-navy-500">{hint}</p> : null}
        </div>
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110", ICON_TONES[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
