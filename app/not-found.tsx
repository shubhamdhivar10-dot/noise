import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-navy-100 bg-white p-8 text-center shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-5 font-display text-5xl font-extrabold tracking-tight text-navy-950">404</p>
        <h1 className="mt-2 font-display text-xl font-bold text-navy-900">This page is quiet — it doesn&apos;t exist</h1>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          The page you were looking for may have moved, or the complaint you tried to open belongs to someone else.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Back to home
          </Link>
          <Link href="/dashboard" className={buttonClasses({ variant: "outline" })}>
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
