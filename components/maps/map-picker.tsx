"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-navy-50 text-xs font-medium text-navy-400">
      Loading map…
    </div>
  ),
});

/** Interactive OpenStreetMap picker. Click anywhere to drop the complaint pin. */
export function MapPicker({
  latitude,
  longitude,
  onChange,
  className,
  height = 300,
}: {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
  className?: string;
  height?: number;
}) {
  const hasPin = latitude !== null && longitude !== null;
  const center: [number, number] = hasPin ? [latitude, longitude] : DEFAULT_MAP_CENTER;

  return (
    <div className={cn("overflow-hidden rounded-2xl border border-navy-200 bg-navy-50", className)} style={{ height }}>
      <MapCanvas
        center={center}
        zoom={hasPin ? 15 : DEFAULT_MAP_ZOOM}
        pickable
        onPick={(lat, lng) => onChange(Number(lat.toFixed(6)), Number(lng.toFixed(6)))}
        markers={
          hasPin
            ? [
                {
                  id: "picked",
                  lat: latitude,
                  lng: longitude,
                  title: "Complaint location",
                  color: "#0d9488",
                },
              ]
            : []
        }
      />
      <div className="flex items-center gap-1.5 border-t border-navy-100 bg-white px-3 py-2 text-xs text-navy-500">
        <MapPin className="h-3.5 w-3.5 text-teal-600" />
        {hasPin
          ? `Pin set at ${latitude.toFixed(5)}, ${longitude.toFixed(5)} — click the map to adjust.`
          : "Click on the map to pin the exact noise location (optional but recommended)."}
      </div>
    </div>
  );
}
