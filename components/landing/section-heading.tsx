import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  light = false,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left", className)}>
      <p
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.16em]",
          light ? "bg-white/10 text-teal-300 ring-1 ring-white/15" : "bg-teal-50 text-teal-700 ring-1 ring-teal-100",
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl",
          light ? "text-white" : "text-navy-900",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-4 text-base leading-relaxed", light ? "text-navy-200" : "text-navy-500")}>{description}</p>
      ) : null}
    </div>
  );
}
