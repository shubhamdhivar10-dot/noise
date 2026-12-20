/**
 * Reverse-geocodes coordinates into a human readable address using the
 * OpenStreetMap Nominatim service. Fails softly (returns null) so the citizen
 * can always type the address manually.
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      { headers: { Accept: "application/json" }, signal: controller.signal },
    );
    clearTimeout(timer);
    if (!response.ok) return null;
    const data = (await response.json()) as { display_name?: unknown };
    return typeof data.display_name === "string" ? data.display_name : null;
  } catch {
    return null;
  }
}
