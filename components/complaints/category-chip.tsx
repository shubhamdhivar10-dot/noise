import { CATEGORY_META, type NoiseCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function CategoryIcon({ category, className }: { category: NoiseCategory; className?: string }) {
  const meta = CATEGORY_META[category] ?? CATEGORY_META.other;
  const Icon = meta.icon;
  return (
    <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-navy-100", className)}>
      <Icon className="h-5 w-5" />
    </span>
  );
}

export function categoryLabel(category: NoiseCategory) {
  return (CATEGORY_META[category] ?? CATEGORY_META.other).label;
}
