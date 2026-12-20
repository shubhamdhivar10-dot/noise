import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Volume2 } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

const EQ_BARS = [38, 62, 84, 100, 72, 54, 90, 66, 46, 78, 58, 36, 88, 70, 52, 94, 64, 42];

const HIGHLIGHTS = [
  { icon: MapPin, label: "Pin the exact location" },
  { icon: ShieldCheck, label: "Private by default" },
  { icon: CheckCircle2, label: "Track every status change" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-950 pt-[72px] text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-80" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-navy-500/30 blur-3xl" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-28">
        <div className="lg:col-span-7">
          <p className="inline-flex animate-fade-in items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-teal-200 ring-1 ring-white/10">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-teal-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
            </span>
            Smart Noise Pollution Complaint &amp; Monitoring Portal
          </p>

          <h1 className="mt-6 animate-fade-up font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Make Your <span className="bg-gradient-to-r from-teal-300 via-teal-200 to-emerald-200 bg-clip-text text-transparent">Neighborhood</span> Quieter.
          </h1>

          <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-navy-200 sm:text-lg" style={{ animationDelay: "80ms" }}>
            NoiseWatch lets you report excessive noise in your locality in under a minute — with photo evidence, an
            exact location pin and a live timeline that follows your complaint from submission to resolution.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "140ms" }}>
            <Link href="/report" className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
              <Volume2 className="h-5 w-5" /> Report Noise Pollution
            </Link>
            <Link
              href="#how-it-works"
              className={buttonClasses({
                variant: "ghost",
                size: "lg",
                className: "w-full border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto",
              })}
            >
              Explore How It Works <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 text-sm text-navy-200" style={{ animationDelay: "200ms" }}>
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-teal-300" /> {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-5">
          <div className="animate-float-slow relative mx-auto max-w-md rounded-[2rem] border border-white/10 bg-white/[0.06] p-2 shadow-2xl shadow-navy-950/50 backdrop-blur-xl">
            <div className="rounded-[1.6rem] bg-gradient-to-b from-navy-900 to-navy-950 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-300">Live noise monitor</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">Indiranagar</p>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                  Monitoring
                </span>
              </div>

              <div className="mt-7 flex h-36 items-end justify-between gap-[5px]" aria-hidden="true">
                {EQ_BARS.map((height, index) => (
                  <span
                    key={index}
                    className="w-full origin-bottom rounded-full bg-gradient-to-t from-teal-500 to-teal-200 animate-eq"
                    style={{ height: `${height}%`, animationDelay: `${(index % 6) * 120}ms` }}
                  />
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] font-medium text-navy-300">Night limit</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">45 dB</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] font-medium text-navy-300">Day limit</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">55 dB</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                  <p className="text-[11px] font-medium text-navy-300">Zone</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">Res.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="animate-float absolute -left-4 top-8 hidden rounded-2xl border border-white/10 bg-white/95 p-3.5 text-navy-900 shadow-xl shadow-navy-950/30 sm:flex sm:items-center sm:gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold">Complaint resolved</p>
              <p className="text-[11px] text-navy-500">Notice served · Night work stopped</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
