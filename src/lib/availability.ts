import { VenueSection } from "@/types/booking";

/**
 * Demo availability: sections marked `available: false` (or category
 * "sold") are always sold. Everything else flips to sold on some
 * dates using a stable hash of (date + section id), so changing the
 * date in the UI visibly changes the floor — without a backend.
 *
 * When you connect a real backend, replace this function with an
 * API lookup and everything else keeps working.
 */
export function isAvailableOn(section: VenueSection, isoDate: string): boolean {
  if (!section.available) return false;
  let h = 0;
  const key = `${isoDate}:${section.id}`;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  // ~18% of open sections read as sold on any given date.
  return h % 100 >= 18;
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString("en-US")}`;
}

export function formatDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date
    .toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
    .toUpperCase();
}
