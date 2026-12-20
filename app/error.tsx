"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonClasses } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-navy-100 bg-white p-8 text-center shadow-[0_10px_40px_-24px_rgba(8,22,40,0.28)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-xl font-extrabold text-navy-950">Something went wrong</h1>
        <p className="mt-2 text-sm leading-relaxed text-navy-500">
          We couldn&apos;t load this part of NoiseWatch. The issue has been logged — please try again in a moment.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={reset} variant="primary">
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
          <a href="/" className={buttonClasses({ variant: "outline" })}>
            Back to home
          </a>
        </div>
      </div>
    </div>
  );
}
