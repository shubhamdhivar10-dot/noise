"use client";

import { useState } from "react";
import { ImageIcon, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

/** Complaint evidence image with an accessible click-to-zoom preview. */
export function ComplaintImage({
  url,
  alt,
  className,
  label,
}: {
  url: string | null | undefined;
  alt: string;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  if (!url) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 py-10 text-navy-400", className)}>
        <ImageIcon className="h-6 w-6" />
        <span className="text-xs font-medium">No image attached</span>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("group relative block w-full overflow-hidden rounded-2xl border border-navy-100 bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500", className)}
        aria-label={`Open larger preview: ${alt}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-navy-950/60 via-transparent to-transparent p-3 opacity-90">
          <span className="text-xs font-semibold text-white">{label ?? "View evidence"}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-navy-900 shadow-sm">
            <ZoomIn className="h-4 w-4" />
          </span>
        </span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[120] flex animate-fade-in items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={alt} className="mx-auto max-h-[82vh] w-auto rounded-xl object-contain" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-full bg-navy-900/85 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-navy-900"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
