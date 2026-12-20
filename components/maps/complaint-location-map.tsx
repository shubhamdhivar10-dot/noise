"use client";

import dynamic from "next/dynamic";
import { ExternalLink } from "lucide-react";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-navy-50 text-xs font-medium text-navy-400">
      Loading map…
    </div>
  ),
});

/** Read-only OpenStreetMap view of a single complaint location. */
export function ComplaintLocationMap({
  latitude,
  longitude,
  title,
  subtitle,
  height = 240,
}: {
  latitude: number;
  longitude: number;
  title: string;
  subtitle?: string;
  height?: number;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-navy-200 bg-navy-50" style={{ height }}>
      <MapCanvas
        center={[latitude, longitude]}
        zoom={15}
        markers={[{ id: "complaint", lat: latitude, lng: longitude, title, subtitle, color: "#0d9488" }]}
      />
      <div className="flex items-center justify-between gap-2 border-t border-navy-100 bg-white px-3 py-2 text-xs text-navy-500">
        <span>
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </span>
        <a
          href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
        >
          Open in OSM <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
