import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/logo";

const BENEFITS = [
  "Report construction, traffic, loudspeaker, industrial and event noise in under a minute.",
  "Attach a photo, pin the exact location and choose the severity of the disturbance.",
  "Track every complaint from submission to resolution with a clear status timeline.",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-navy-50/60 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-navy-950 bg-grid-dark lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -left-28 top-16 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-300 ring-1 ring-inset ring-teal-400/30">
            <ShieldCheck className="h-3.5 w-3.5" /> Civic noise monitoring
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-white">
            Make your neighborhood quieter, one report at a time.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-navy-200">
            NoiseWatch connects residents with local authorities so noise pollution complaints are recorded, routed and resolved transparently.
          </p>
          <ul className="mt-8 space-y-3.5">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-sm leading-relaxed text-navy-100">
                <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-teal-400" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-navy-400">
          Your complaints are private. Only you and authorized administrators can view them.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:px-12">
          <Logo className="lg:hidden" />
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-600 transition hover:bg-white hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-md animate-fade-up">{children}</div>
        </div>
      </main>
    </div>
  );
}
