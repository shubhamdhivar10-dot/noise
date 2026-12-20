"use server";

import { reverseGeocode } from "../geo";

/** Server-side reverse geocoding helper for the complaint location picker. */
export async function reverseGeocodeAction(latitude: number, longitude: number): Promise<string | null> {
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return reverseGeocode(latitude, longitude);
}
