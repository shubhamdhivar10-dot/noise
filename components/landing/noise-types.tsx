import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_META, NOISE_CATEGORIES } from "@/lib/constants";
import { SectionHeading } from "./section-heading";

export function NoiseTypes() {
  return (
    <section id="noise-types" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Types of noise pollution"
          title="Six common sources. One simple way to report them."
          description="Pick the category that best describes the disturbance — it routes your complaint to the right review checklist and helps civic teams see patterns across the city."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NOISE_CATEGORIES.map((category, index) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            return (
              <Link
                key={category}
                href={`/report?category=${category}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-[0_20px_50px_-24px_rgba(20,184,166,0.4)]"
              >
                <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-teal-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
                <div className="relative flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-teal-300 transition-colors duration-300 group-hover:bg-teal-500 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-sm font-bold text-navy-200">0{index + 1}</span>
                </div>
                <h3 className="relative mt-5 font-display text-lg font-bold text-navy-900">{meta.label}</h3>
                <p className="relative mt-2 flex-1 text-sm leading-relaxed text-navy-500">{meta.description}</p>
                <p className="relative mt-4 text-xs font-semibold uppercase tracking-wide text-navy-400">{meta.examples}</p>
                <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 transition-colors group-hover:text-teal-700">
                  Report this noise <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
