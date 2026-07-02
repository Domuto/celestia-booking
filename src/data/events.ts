/**
 * ─────────────────────────────────────────────────────────────
 *  EVENT NIGHTS — the landing page rail reads this file
 * ─────────────────────────────────────────────────────────────
 *
 * Each entry is one bookable night. The landing page (`/`) shows a
 * card per event; tapping one opens the 3D floor at `/e/[id]` with
 * that night's date wired into availability.
 *
 * `date` is an ISO string (yyyy-mm-dd) and drives the sold/available
 * logic in src/lib/availability.ts, so different nights show a
 * different floor. The weekday label is derived from it at render
 * time, so you never have to keep the weekday in sync by hand.
 */
export interface VenueEvent {
  /** URL slug — keep it lowercase and dash-separated. */
  id: string;
  /** Headlining act / night name shown on the card and header. */
  name: string;
  /** ISO date (yyyy-mm-dd). Drives availability. */
  date: string;
  /** Door-to-close time, shown on the card. */
  time: string;
  /** Accent hue for the card border + glow (hex). */
  accent: string;
}

export const events: VenueEvent[] = [
  { id: "celestia", name: "CELESTIA", date: "2026-07-01", time: "11:30 PM – 4:00 AM", accent: "#e9b64d" },
  { id: "onoma", name: "ONOMA", date: "2026-07-02", time: "11:30 PM – 4:00 AM", accent: "#84cd6e" },
  { id: "juany-bravo", name: "JUANY BRAVO", date: "2026-07-03", time: "11:30 PM – 4:00 AM", accent: "#63c5f7" },
  { id: "luca-saporito", name: "LUCA SAPORITO", date: "2026-07-04", time: "11:30 PM – 4:00 AM", accent: "#e9b64d" },
  { id: "barut", name: "BARUT", date: "2026-07-08", time: "11:30 PM – 4:00 AM", accent: "#c98be0" },
  { id: "sparrow", name: "SPARROW", date: "2026-07-09", time: "11:30 PM – 4:00 AM", accent: "#84cd6e" },
  { id: "enoo-napa", name: "ENOO NAPA", date: "2026-07-10", time: "11:30 PM – 4:00 AM", accent: "#63c5f7" },
  { id: "samantha-loveridge", name: "SAMANTHA LOVERIDGE", date: "2026-07-11", time: "11:30 PM – 4:00 AM", accent: "#e9b64d" },
  { id: "darmon", name: "DARMON", date: "2026-07-16", time: "11:30 PM – 4:00 AM", accent: "#c98be0" },
  { id: "nico-de-andrea", name: "NICO DE ANDREA", date: "2026-07-31", time: "11:30 PM – 4:00 AM", accent: "#63c5f7" },
];

export function getEvent(id: string): VenueEvent | undefined {
  return events.find((e) => e.id === id);
}
