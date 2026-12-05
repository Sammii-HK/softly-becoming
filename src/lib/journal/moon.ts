// True new and full moons for a calendar year, from the astronomy-engine ephemeris.
// Nothing here is estimated: dates, times and signs all come from the library.
import * as Astronomy from "astronomy-engine";

export type MoonKind = "new" | "full";

export interface MoonEvent {
  kind: MoonKind;
  /** Exact moment (UTC). */
  at: Date;
  /** Zodiac sign the Moon occupies at that moment (tropical). */
  sign: string;
  /** Degree within the sign, 0-29. */
  degree: number;
}

export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

/** Ecliptic longitude (degrees) of the Moon at a moment. */
export function moonLongitude(at: Date): number {
  return Astronomy.EclipticGeoMoon(at).lon;
}

export function signOf(longitude: number): { sign: string; degree: number } {
  const lon = ((longitude % 360) + 360) % 360;
  return { sign: SIGNS[Math.floor(lon / 30)], degree: Math.floor(lon % 30) };
}

/** Every new and full moon whose exact moment falls in the given UTC year, in order. */
export function moonEventsForYear(year: number): MoonEvent[] {
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));
  const events: MoonEvent[] = [];
  for (const [phase, kind] of [[0, "new"], [180, "full"]] as const) {
    let cursor = start;
    for (;;) {
      const found = Astronomy.SearchMoonPhase(phase, cursor, 40);
      if (!found) break;
      const at = found.date;
      if (at >= end) break;
      events.push({ kind, at, ...signOf(moonLongitude(at)) });
      cursor = new Date(at.getTime() + 24 * 3600 * 1000);
    }
  }
  return events.sort((a, b) => a.at.getTime() - b.at.getTime());
}
