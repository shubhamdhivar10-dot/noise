import { Database, ExternalLink, Info, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shown whenever NoiseWatch has no Supabase credentials configured yet, so every
 * page degrades gracefully with concrete setup steps instead of a runtime crash.
 */
export function SetupNotice({
  compact = false,
  className,
  title = "Connect Supabase to activate NoiseWatch",
}: {
  compact?: boolean;
  className?: string;
  title?: string;
}) {
  if (compact) {
    return (
      <div className={cn("flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between", className)}>
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">Setup needed:</strong> add <code className="rounded bg-white/70 px-1 py-0.5 text-xs">SUPABASE_URL</code> and{" "}
            <code className="rounded bg-white/70 px-1 py-0.5 text-xs">SUPABASE_ANON_KEY</code> in Settings → Environment variables to enable sign-in, complaints and live statistics.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className={cn("rounded-3xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] sm:p-8", className)}>
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
          <Database className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-navy-500">
            NoiseWatch stores profiles, complaints and images in Supabase. Authentication, complaint submissions and live statistics turn on as soon as the
            project credentials are available.
          </p>
        </div>
      </div>
      <ol className="mt-6 grid gap-3 text-sm text-navy-700 md:grid-cols-3">
        <li className="rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">1</span>
          <p className="mt-3 font-semibold text-navy-900">Connect Supabase</p>
          <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-navy-500">
            <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            In Settings → Supabase, verify the project. Or set <code className="rounded bg-white px-1">SUPABASE_URL</code> and{" "}
            <code className="rounded bg-white px-1">SUPABASE_ANON_KEY</code>.
          </p>
        </li>
        <li className="rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">2</span>
          <p className="mt-3 font-semibold text-navy-900">Run the SQL schema</p>
          <p className="mt-1 text-xs leading-relaxed text-navy-500">
            Execute <code className="rounded bg-white px-1">supabase/schema.sql</code> in the Supabase SQL editor, then optionally <code className="rounded bg-white px-1">supabase/seed.sql</code>.
          </p>
        </li>
        <li className="rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">3</span>
          <p className="mt-3 font-semibold text-navy-900">Reload this page</p>
          <p className="mt-1 text-xs leading-relaxed text-navy-500">
            Create an account, submit a complaint and sign in to the admin dashboard. Setup steps are also in <code className="rounded bg-white px-1">README.md</code>.
          </p>
        </li>
      </ol>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-navy-400">
        <ExternalLink className="h-3.5 w-3.5" />
        Never place a service-role key in this app — all access is governed by Row Level Security.
      </p>
    </div>
  );
}
