"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface CanvasMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  href?: string;
  color?: string;
}

export interface MapCanvasProps {
  center: [number, number];
  zoom?: number;
  markers?: CanvasMarker[];
  pickable?: boolean;
  onPick?: (lat: number, lng: number) => void;
  /** When true the map fits all markers into view (admin map). */
  fit?: boolean;
  className?: string;
}

const PIN_COLORS: Record<string, string> = {
  submitted: "#4972a1",
  under_review: "#d97706",
  in_progress: "#0d9488",
  resolved: "#059669",
  rejected: "#e11d48",
};

export function pinColor(status: string) {
  return PIN_COLORS[status] ?? "#0d9488";
}

const iconCache = new Map<string, L.DivIcon>();
function pinIcon(color: string) {
  const cached = iconCache.get(color);
  if (cached) return cached;
  const icon = L.divIcon({
    className: "nw-map-pin",
    html: `<span style="display:block;width:30px;height:40px;filter:drop-shadow(0 4px 6px rgba(8,22,40,.35))"><svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 30 40"><path d="M15 0C6.7 0 0 6.7 0 15c0 10.4 13.1 23.6 13.7 24.2a1.9 1.9 0 0 0 2.6 0C16.9 38.6 30 25.4 30 15 30 6.7 23.3 0 15 0Z" fill="${color}"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg></span>`,
    iconSize: [30, 40],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
  });
  iconCache.set(color, icon);
  return icon;
}

function ClickPicker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function ViewSync({
  lat,
  lng,
  zoom,
  enabled,
}: {
  lat?: number | null;
  lng?: number | null;
  zoom?: number;
  enabled: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (!enabled || lat === null || lat === undefined || lng === null || lng === undefined) return;
    map.setView([lat, lng], zoom ?? Math.max(map.getZoom(), 13), { animate: true });
  }, [enabled, lat, lng, zoom, map]);
  return null;
}

function FitMarkers({ markers }: { markers: CanvasMarker[] }) {
  const map = useMap();
  const key = useMemo(() => markers.map((m) => `${m.lat.toFixed(4)},${m.lng.toFixed(4)}`).join("|"), [markers]);
  useEffect(() => {
    if (markers.length === 0) return;
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 14);
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
    map.fitBounds(bounds.pad(0.2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

export default function MapCanvas({
  center,
  zoom = 12,
  markers = [],
  pickable = false,
  onPick,
  fit = false,
  className,
}: MapCanvasProps) {
  const single = markers.length === 1 ? markers[0] : null;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={false}
      className={className ?? "h-full w-full"}
      attributionControl
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {pickable && onPick ? <ClickPicker onPick={onPick} /> : null}
      {fit ? <FitMarkers markers={markers} /> : null}
      {!fit && single ? <ViewSync lat={single.lat} lng={single.lng} zoom={zoom} enabled /> : null}
      {markers.map((m) => (
        <Marker key={m.id} position={[m.lat, m.lng]} icon={pinIcon(m.color ?? "#0d9488")}>
          <Popup>
            <div className="min-w-[180px] space-y-1">
              <p className="text-sm font-bold text-navy-900">{m.title}</p>
              {m.subtitle ? <p className="text-xs text-navy-500">{m.subtitle}</p> : null}
              {m.href ? (
                <Link href={m.href} className="inline-block pt-1 text-xs font-semibold text-teal-700 underline">
                  View complaint →
                </Link>
              ) : null}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
