import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClasses } from "./button";

export function Pagination({
  page,
  pageCount,
  makeHref,
}: {
  page: number;
  pageCount: number;
  makeHref: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Pagination">
      <p className="text-sm text-navy-500">
        Page <span className="font-semibold text-navy-900">{page}</span> of <span className="font-semibold text-navy-900">{pageCount}</span>
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={makeHref(page - 1)} className={buttonClasses({ variant: "outline", size: "sm" })}>
            <ChevronLeft className="h-4 w-4" /> Previous
          </Link>
        ) : (
          <span className={buttonClasses({ variant: "outline", size: "sm", className: "pointer-events-none opacity-50" })}>
            <ChevronLeft className="h-4 w-4" /> Previous
          </span>
        )}
        {page < pageCount ? (
          <Link href={makeHref(page + 1)} className={buttonClasses({ variant: "outline", size: "sm" })}>
            Next <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className={buttonClasses({ variant: "outline", size: "sm", className: "pointer-events-none opacity-50" })}>
            Next <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </nav>
  );
}
