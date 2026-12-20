import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminMapPanel, MappedComplaintList } from "@/components/maps/admin-map";
import { requireAdmin } from "@/lib/auth";
import { getMappableComplaints } from "@/lib/queries/complaints";
import { COMPLAINT_STATUSES, STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Complaints map",
  description: "Geographic view of pinned noise complaints across the city.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function param(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

export default async function AdminMapPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const statusFilter = param(params.status);

  const complaints = await getMappableComplaints(supabase, statusFilter);
  const pinned = complaints.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-600">Admin console</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            Complaints map
          </h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {pinned === 0
              ? "No complaints with pinned coordinates match this view."
              : `${pinned} pinned ${pinned === 1 ? "complaint" : "complaints"} shown. Only aggregated complaint data is displayed — no citizen identity.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/complaints" className={buttonClasses({ variant: "outline", size: "sm" })}>
            <MapPin className="h-4 w-4" /> List view
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/map"
          className={buttonClasses({
            variant: statusFilter ? "outline" : "primary",
            size: "sm",
          })}
        >
          All statuses
        </Link>
        {COMPLAINT_STATUSES.map((value) => (
          <Link
            key={value}
            href={`/admin/map?status=${value}`}
            className={cn(
              buttonClasses({
                variant: statusFilter === value ? "primary" : "outline",
                size: "sm",
              }),
            )}
          >
            {STATUS_META[value].label}
          </Link>
        ))}
        {statusFilter ? (
          <Link href="/admin/map" className={buttonClasses({ variant: "ghost", size: "sm" })}>
            <X className="h-4 w-4" /> Clear
          </Link>
        ) : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden p-0">
          <CardContent className="p-4">
            <AdminMapPanel complaints={complaints} height={520} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Pinned complaints</CardTitle>
              <CardDescription>Open a complaint to review and triage it</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <MappedComplaintList complaints={complaints} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
