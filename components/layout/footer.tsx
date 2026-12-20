import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { SITE } from "@/lib/constants";

const PLATFORM_LINKS = [
  { href: "/report", label: "Report a complaint" },
  { href: "/dashboard", label: "Track complaints" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#noise-types", label: "Types of noise pollution" },
];

const RESOURCE_LINKS = [
  { href: "/#awareness", label: "Noise awareness" },
  { href: "/#features", label: "Platform features" },
  { href: "/#statistics", label: "Live statistics" },
  { href: "/login", label: "Sign in" },
];

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-navy-950 text-navy-200">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 left-1/3 h-72 w-72 rounded-full bg-teal-500/20 blur-3xl" aria-hidden="true" />
      <div className="container-page relative py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-300">
              NoiseWatch helps citizens report neighbourhood noise pollution with photo evidence and gives civic teams the tools to resolve every complaint
              transparently.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-teal-300 ring-1 ring-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> Report Noise. Create Peace.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-navy-300 transition hover:text-teal-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Resources</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-navy-300 transition hover:text-teal-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Contact</h3>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <a href={`mailto:${SITE.email}`} className="text-navy-200 transition hover:text-teal-300">
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <a href={`tel:${SITE.phone.replace(/\s+/g, "")}`} className="text-navy-200 transition hover:text-teal-300">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span className="text-navy-300">{SITE.address}</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400">
                Get started <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15">
                Track a complaint
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-navy-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NoiseWatch. Built for quieter neighbourhoods.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Privacy-first: complaint details are visible only to their author and moderators.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
