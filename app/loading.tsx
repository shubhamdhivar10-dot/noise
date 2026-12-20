import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-navy-500">
      <Spinner className="h-8 w-8 text-teal-600" />
      <p className="text-sm font-medium">Loading NoiseWatch…</p>
    </div>
  );
}
