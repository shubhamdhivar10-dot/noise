import Link from "next/link";
import {
  BarChart3,
  Camera,
  FileSearch,
  History,
  MapPinned,
  ShieldCheck,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
import { buttonClasses } from "@/components/ui/button";

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Camera,
    title: "Photo evidence uploads",
    body: "Attach a clear image of the noise source or situation. Files are validated (JPEG, PNG or WebP up to 5 MB) and stored privately per citizen.",
  },
  {
    icon: History,
    title: "Live status timeline",
    body: "Every complaint keeps a full status history — Submitted, Under Review, In Progress, Resolved or Rejected — with timestamps and notes.",
  },
  {
    icon: FileSearch,
    title: "Transparent admin responses",
    body: "Moderators write a documented response with every action, so citizens see what was inspected, decided and enforced.",
  },
  {
    icon: MapPinned,
    title: "Interactive location map",
    body: "Pin the exact location on an OpenStreetMap-powered map. Admins see complaint markers; citizens' personal details stay private.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based security",
    body: "Supabase Auth protects every route, and PostgreSQL Row Level Security guarantees citizens only ever reach their own complaints.",
  },
  {
    icon: BarChart3,
    title: "Analytics for action",
    body: "Administrators get interactive charts of volume, categories, severity and resolution times to spot hotspots and measure response.",
  },
  {
    icon: Users,
    title: "Citizen & admin workspaces",
    body: "Citizens track their own history from a personal dashboard. Admins search, filter, manage and update complaints from one console.",
  },
  {
    icon: Smartphone,
    title: "Built for every screen",
    body: "Responsive navigation, accessible contrast, clear empty states and loading indicators — a full experience on phone, tablet and desktop.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 bg-navy-50/60 py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Platform features"
          title="Everything you need to report, track and resolve noise"
          description="NoiseWatch combines a citizen-first complaint flow with a serious administrative toolkit — all backed by PostgreSQL and Row Level Security."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100 transition group-hover:bg-teal-500 group-hover:text-white group-hover:ring-teal-500">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-base font-bold text-navy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/report" className={buttonClasses({ variant: "primary", size: "lg" })}>
            Report Noise Pollution
          </Link>
          <Link href="/login" className={buttonClasses({ variant: "outline", size: "lg" })}>
            Sign in to track complaints
          </Link>
        </div>
      </div>
    </section>
  );
}
