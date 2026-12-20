import Link from "next/link";
import { CheckCircle2, ClipboardList, SearchCheck, ArrowRight } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { buttonClasses } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Report the noise",
    body: "Sign in, choose the noise source — construction, traffic, loudspeakers, industrial, events or other — pin the location, describe the issue and attach a photo.",
    points: ["Takes under a minute", "Photo & location evidence", "Unique complaint ID"],
  },
  {
    number: "02",
    icon: SearchCheck,
    title: "We review & act",
    body: "Your complaint goes to the NoiseWatch moderation team. Every review, inspection and administrative action is recorded with a timestamp and a written response.",
    points: ["Under Review → In Progress", "Admin responses attached", "Status history kept"],
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Track it to resolution",
    body: "Follow your live timeline from Submitted to Resolved. You always know who acted on your complaint, when, and what changed in your neighbourhood.",
    points: ["Live progress timeline", "Transparent outcomes", "Full complaint history"],
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 overflow-hidden bg-navy-950 py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl" aria-hidden="true" />

      <div className="container-page relative">
        <SectionHeading
          light
          eyebrow="How it works"
          title="From noisy night to peaceful street, in three steps"
          description="No paperwork, no call centres. A clear, accountable path that keeps citizens informed at every stage."
        />

        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          {STEPS.map(({ number, icon: Icon, title, body, points }, index) => (
            <li key={number} className="relative">
              <div className="h-full rounded-3xl border border-white/10 bg-white/[0.05] p-7 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/40 hover:bg-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-lg shadow-teal-500/25">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-4xl font-extrabold text-white/10">{number}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-navy-200">{body}</p>
                <ul className="mt-5 space-y-2">
                  {points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-sm text-navy-100">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" /> {point}
                    </li>
                  ))}
                </ul>
              </div>
              {index < STEPS.length - 1 ? (
                <span className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-navy-900 text-teal-300 lg:flex">
                  <ArrowRight className="h-4 w-4" />
                </span>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-teal-500/15 via-navy-800/40 to-navy-900/40 p-6 sm:flex-row sm:p-8">
          <div>
            <p className="font-display text-lg font-bold text-white">Ready to report noise in your area?</p>
            <p className="mt-1 text-sm text-navy-200">Create your free citizen account and submit a complaint with photo evidence.</p>
          </div>
          <Link href="/register" className={buttonClasses({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}>
            Create citizen account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
