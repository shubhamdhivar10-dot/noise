"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Plus,
  ShieldCheck,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo, LogoMark } from "./logo";
import { buttonClasses } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { signOutAction } from "@/lib/actions/auth";
import { cn, getInitials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const CITIZEN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/report", label: "Report Noise", icon: Plus },
  { href: "/dashboard/complaints", label: "My Complaints", icon: ClipboardList },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/complaints", label: "Complaints", icon: ClipboardList },
  { href: "/admin/map", label: "Complaint Map", icon: Map },
  { href: "/dashboard", label: "Citizen view", icon: Home },
];

export interface ShellUser {
  name: string;
  email: string;
  role: string;
  locality?: string | null;
}

export function DashboardShell({
  variant,
  user,
  children,
}: {
  variant: "citizen" | "admin";
  user: ShellUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = variant === "admin" ? ADMIN_NAV : CITIZEN_NAV;
  const isAdmin = user.role === "admin";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
        <Logo href={variant === "admin" ? "/admin" : "/dashboard"} variant="light" />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-2 text-navy-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset",
            variant === "admin" ? "bg-teal-500/15 text-teal-300 ring-teal-400/30" : "bg-white/5 text-navy-200 ring-white/10",
          )}
        >
          {variant === "admin" ? <ShieldCheck className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}
          {variant === "admin" ? "Admin console" : "Citizen portal"}
        </span>
      </div>

      <nav className="mt-4 flex-1 space-y-1 px-3" aria-label={variant === "admin" ? "Admin navigation" : "Citizen navigation"}>
        {items.map((item) => {
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-teal-500/15 text-white ring-1 ring-inset ring-teal-400/30"
                  : "text-navy-300 hover:bg-white/5 hover:text-white",
              )}
            >
              <item.icon className={cn("h-[18px] w-[18px] transition-colors", active ? "text-teal-300" : "text-navy-400 group-hover:text-teal-300")} />
              {item.label}
              {item.href === "/report" ? (
                <span className="ml-auto rounded-md bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-200">NEW</span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="m-3 rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-sm font-bold text-white">
            {getInitials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-navy-400">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Badge tone={isAdmin ? "teal" : "slate"} className="bg-white/10 text-navy-100 ring-white/15">
            {isAdmin ? "Administrator" : "Citizen"}
          </Badge>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-200 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-50/60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col overflow-hidden bg-navy-950 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex h-full flex-col">{sidebar}</div>
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 animate-fade-in bg-navy-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 max-w-[85vw] animate-fade-in flex-col overflow-hidden bg-navy-950 shadow-2xl">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/85 backdrop-blur-xl">
          <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-navy-200 text-navy-800 transition hover:bg-navy-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link href="/" className="flex items-center gap-2 lg:hidden">
                <LogoMark className="h-9 w-9" />
                <span className="font-display text-base font-extrabold text-navy-900">
                  Noise<span className="text-teal-500">Watch</span>
                </span>
              </Link>
              <p className="hidden text-sm font-medium text-navy-500 lg:block">
                {variant === "admin" ? "Administration console" : `Welcome back, ${user.name.split(" ")[0]}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {variant === "admin" ? (
                <Link href="/admin/complaints?status=submitted" className={buttonClasses({ variant: "outline", size: "sm", className: "hidden sm:inline-flex" })}>
                  <ClipboardList className="h-4 w-4" /> Review queue
                </Link>
              ) : (
                <Link href="/report" className={buttonClasses({ variant: "primary", size: "sm" })}>
                  <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Report Noise</span>
                  <span className="sm:hidden">Report</span>
                </Link>
              )}
              {variant === "admin" ? (
                <Link href="/dashboard" className={buttonClasses({ variant: "ghost", size: "sm", className: "hidden md:inline-flex" })}>
                  <ArrowLeft className="h-4 w-4" /> Citizen view
                </Link>
              ) : isAdmin ? (
                <Link href="/admin" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  <ShieldCheck className="h-4 w-4" /> <span className="hidden sm:inline">Admin</span>
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
