"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogIn, Menu, Plus, ShieldCheck, X } from "lucide-react";
import { Logo } from "./logo";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#noise-types", label: "Noise types" },
  { href: "/#features", label: "Features" },
  { href: "/#contact", label: "Contact" },
];

export interface NavUser {
  name: string;
  role: string;
}

export function Navbar({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-navy-100/80 bg-white/90 shadow-[0_8px_30px_-20px_rgba(8,22,40,0.35)] backdrop-blur-xl" : "bg-white/70 backdrop-blur-md",
      )}
    >
      <nav className="container-page flex h-[72px] items-center justify-between gap-4" aria-label="Primary">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-navy-600 transition-colors hover:bg-navy-50 hover:text-navy-900"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              {user.role === "admin" ? (
                <Link href="/admin" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  <ShieldCheck className="h-4 w-4" /> Admin
                </Link>
              ) : null}
              <Link href="/dashboard" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <Link href="/report" className={buttonClasses({ variant: "primary", size: "sm" })}>
                <Plus className="h-4 w-4" /> Report Noise
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                <LogIn className="h-4 w-4" /> Sign in
              </Link>
              <Link href="/register" className={buttonClasses({ variant: "primary", size: "sm" })}>
                <Plus className="h-4 w-4" /> Report Noise
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-800 transition hover:bg-navy-50 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open ? (
        <div id="mobile-nav" className="animate-fade-in border-t border-navy-100 bg-white/95 backdrop-blur-xl lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-navy-700 transition hover:bg-navy-50"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-navy-100 pt-4">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setOpen(false)} className={buttonClasses({ variant: "secondary", size: "sm" })}>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link href="/report" onClick={() => setOpen(false)} className={buttonClasses({ variant: "primary", size: "sm" })}>
                    <Plus className="h-4 w-4" /> Report Noise
                  </Link>
                  {user.role === "admin" ? (
                    <Link href="/admin" onClick={() => setOpen(false)} className={buttonClasses({ variant: "outline", size: "sm", className: "col-span-2" })}>
                      <ShieldCheck className="h-4 w-4" /> Admin dashboard
                    </Link>
                  ) : null}
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className={buttonClasses({ variant: "outline", size: "sm" })}>
                    <LogIn className="h-4 w-4" /> Sign in
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className={buttonClasses({ variant: "primary", size: "sm" })}>
                    <Plus className="h-4 w-4" /> Report Noise
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
