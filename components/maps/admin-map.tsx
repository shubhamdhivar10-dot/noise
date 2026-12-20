"use client";

import dynamic from "next/dynamic";
import type { MapComplaint } from "@/lib/types";
import { CategoryIcon } from "@/components/complaints/category-chip";
import { pinColor, type CanvasMarker } from "./map-canvas";
import { StatusBadge } from "@/components/complaints/status-badge";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-navy-50 text-xs font-medium text-navy-400">
      Loading map…
    </div>
  ),
});

/** Interactive map of all pinned complaints for administrators. */
export function AdminMapPanel({
  complaints,
  height = 520,
}: {
  complaints: MapComplaint[];
  height?: number;
}) {
  const markers: CanvasMarker[] = complaints
    .filter((item) => item.latitude !== null && item.longitude !== null)
    .map((item) => ({
      id: item.id,
      lat: Number(item.latitude),
      lng: Number(item.longitude),
      title: `${item.reference_code} · ${item.title}`,
      subtitle: item.location_address,
      href: `/admin/complaints/${item.id}`,
      color: pinColor(item.status),
    }));

  if (markers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50/40 px-6 py-16 text-center" style={{ minHeight: 240 }}>
        <p className="font-display text-base font-bold text-navy-900">No pinned complaints yet</p>
        <p className="mt-1 max-w-sm text-sm text-navy-500">
          Complaints appear here as soon as citizens pin a location on the map while reporting.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-navy-200 bg-navy-50" style={{ height }}>
      <MapCanvas center={[markers[0].lat, markers[0].lng]} markers={markers} fit />
      <div className="pointer-events-none absolute bottom-3 left-3 z-[500] flex flex-wrap gap-1.5 rounded-xl border border-navy-100 bg-white/95 px-3 py-2 text-[11px] font-medium text-navy-600 shadow-sm backdrop-blur">
        {(["submitted", "under_review", "in_progress", "resolved", "rejected"] as const).map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5 capitalize">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: pinColor(status) }} />
            {status.replace(/_/g, " ")}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Compact side list of mapped complaints. */
export function MappedComplaintList({ complaints }: { complaints: MapComplaint[] }) {
  const pinned = complaints.filter((item) => item.latitude !== null && item.longitude !== null);

  if (pinned.length === 0) {
    return <p className="py-6 text-center text-sm text-navy-400">No pinned complaints to list.</p>;
  }

  return (
    <ul className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
      {pinned.map((item) => (
        <li key={item.id}>
          <a
            href={`/admin/complaints/${item.id}`}
            className="flex items-start gap-3 rounded-xl border border-navy-100 p-3 transition hover:border-teal-300 hover:bg-teal-50/40"
          >
            <CategoryIcon category={item.category} className="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy-900">{item.title}</p>
              <p className="mt-0.5 truncate text-xs text-navy-400">{item.location_address}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-teal-700">{item.reference_code}</span>
                <StatusBadge status={item.status} />
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
