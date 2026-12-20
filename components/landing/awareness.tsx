import { Activity, Ear, HeartPulse, MoonStar, Volume2, Wind } from "lucide-react";
import { SectionHeading } from "./section-heading";

const FACTS = [
  {
    icon: Volume2,
    value: "55 dB",
    title: "Daytime limit in residential zones",
    body: "Indian noise rules cap residential daytime noise at 55 dB(A) and night-time noise at 45 dB(A).",
  },
  {
    icon: MoonStar,
    value: "45 dB",
    title: "Night limit — 10 PM to 6 AM",
    body: "Loudspeakers are restricted after 10 PM and high-noise construction is not permitted in the night window.",
  },
  {
    icon: Ear,
    value: "10 dB",
    title: "Extra penalty for impulse noise",
    body: "Trustworthy? No — correction: Impulse noise such as drilling, hammering or firecrackers carries a +10 dB(A) penalty on the measured level.",
  },
  {
    icon: HeartPulse,
    value: "Long term",
    title: "Health impact of chronic noise",
    body: "Sustained exposure to noise pollution is linked to sleep disruption, raised blood pressure and chronic stress.",
  },
];

const SYSTEMS = [
  { icon: Ear, label: "Hearing & sleep" },
  { icon: HeartPulse, label: "Cardiovascular stress" },
  { icon: Activity, label: "Focus & productivity" },
  { icon: Wind, label: "Ambient calm" },
];

export function Awareness() {
  return (
    <section id="awareness" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Noise pollution awareness"
          title="Noise is invisible pollution — until it is measured"
          description="Unwanted sound above permitted limits is a public health issue, not just an annoyance. Every complaint filed on NoiseWatch becomes part of a documented record that civic teams can act on."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(({ icon: Icon, value, title, body }) => (
            <div
              key={title}
              className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_18px_50px_-24px_rgba(20,184,166,0.4)]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-teal-300 transition group-hover:bg-teal-500 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-5 font-display text-2xl font-extrabold text-navy-900">{value}</p>
              <h3 className="mt-1 text-sm font-bold text-navy-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-navy-400">What noise pollution affects</span>
          {SYSTEMS.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-navy-50/60 px-3.5 py-1.5 text-sm font-medium text-navy-700"
            >
              <Icon className="h-4 w-4 text-teal-600" /> {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
