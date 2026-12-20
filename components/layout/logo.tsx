import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/30",
        className,
      )}
      aria-hidden="true"
    >
      <span className="flex h-5 items-end gap-[3px]">
        <span className="w-[3px] rounded-full bg-white/95" style={{ height: "45%" }} />
        <span className="w-[3px] rounded-full bg-white/95" style={{ height: "80%" }} />
        <span className="w-[3px] rounded-full bg-white/95" style={{ height: "100%" }} />
        <span className="w-[3px] rounded-full bg-white/95" style={{ height: "60%" }} />
      </span>
    </span>
  );
}

export function Logo({
  href = "/",
  variant = "dark",
  compact = false,
  className,
}: {
  href?: string;
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="NoiseWatch home">
      <LogoMark className="transition-transform duration-300 group-hover:scale-105" />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-lg font-extrabold tracking-tight",
              variant === "light" ? "text-white" : "text-navy-900",
            )}
          >
            Noise<span className="text-teal-500">Watch</span>
          </span>
          <span className={cn("mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em]", variant === "light" ? "text-teal-200/80" : "text-navy-400")}>
            Report Noise. Create Peace.
          </span>
        </span>
      )}
    </Link>
  );
}
