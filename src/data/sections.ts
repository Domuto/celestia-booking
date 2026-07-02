import { VenueSection } from "@/types/booking";

/**
 * ─────────────────────────────────────────────────────────────
 *  VENUE SECTIONS — edit this file to control everything
 * ─────────────────────────────────────────────────────────────
 *
 * Each entry is one reservable table / booth. The 3D scene reads
 * this file to place floating labels and invisible hitboxes, so
 * you never need to separate meshes inside the GLB.
 *
 * Coordinates are world units. +X is right, +Z is toward the
 * camera (front of the deck), Y is up. The terrace deck is about
 * 27 wide (x: -13.5..13.5) and 19 deep (z: -9.5..9.5). The layout
 * mirrors the printed VIP table map, back (-Z) to front (+Z):
 *   • DJ Booth tables (DB1/DB2) flank the booth along the back rail
 *   • Canopy Middle (M1/M2) then Canopy End (E1/E2) down each side
 *   • High Tops (HT1–HT4) across the middle
 *   • Backside tables (BT1–BT4) along the open-terrace sofa up front
 *
 * The easiest way to position sections over YOUR scan:
 *   1. Run the site and open /admin/hotspots
 *   2. Click the model to drop markers, drag them into place
 *   3. Export the JSON and paste it back into this file
 */
export const VENUE_NAME = "CELESTIA";

const SECTION_PHOTOS = [
  "/venue/original/Celestia-Photo-1.jpg",
  "/venue/original/Celestia-Photo-2.jpg",
  "/venue/original/Celestia-Photo-3.jpg",
  "/venue/original/Celestia-Photo-4.jpg",
  "/venue/original/Celestia-Photo-5.jpg",
  "/venue/original/Celestia-Photo-7.jpg",
  "/venue/original/Celestia-Photo-8.jpg",
  "/venue/original/Celestia-Photo-9.jpg",
  "/venue/original/Celestia-Photo-10.jpg",
  "/venue/original/Celestia-Photo-12.jpg",
  "/venue/original/Celestia-Photo-13.jpg",
];

const SECTION_PANORAMAS = [
  "/venue/original/07012026_223920.jpg",
  "/venue/original/07012026_224331.jpg",
  "/venue/original/07012026_224350.jpg",
  "/venue/original/07012026_230755.jpg",
  "/venue/original/07012026_230912.jpg",
  "/venue/original/07012026_231123.jpg",
  "/venue/original/07012026_231528.jpg",
  "/venue/original/07012026_231718.jpg",
  "/venue/original/07012026_231905.jpg",
  "/venue/original/07012026_231950.jpg",
  "/venue/original/07012026_232043.jpg",
  "/venue/original/07012026_232124.jpg",
];

export const sections: VenueSection[] = [
  // ── DJ Booth tables — L-shaped sectionals flanking the booth ──
  {
    id: "db1",
    name: "DB1",
    price: 2500,
    capacity: 12,
    category: "djbooth",
    available: true,
    labelPosition: { x: -6.5, y: 2.3, z: -7.6 },
    hitbox: { position: { x: -6.5, y: 0.9, z: -7.6 }, size: { x: 3.6, y: 1.9, z: 3.4 } },
    description:
      "Left of the DJ booth against the glass railing — the biggest L-shaped sectional in the house, right on top of the music.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "db2",
    name: "DB2",
    price: 2500,
    capacity: 12,
    category: "djbooth",
    available: true,
    labelPosition: { x: 6.5, y: 2.3, z: -7.6 },
    hitbox: { position: { x: 6.5, y: 0.9, z: -7.6 }, size: { x: 3.6, y: 1.9, z: 3.4 } },
    description:
      "Right of the DJ booth against the glass railing — a full L-shaped sectional with the best sightline to the decks.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },

  // ── Canopy Middle — couch + two chairs, premier canopy area ──
  {
    id: "m1",
    name: "M1",
    price: 1500,
    capacity: 8,
    category: "canopymid",
    available: true,
    labelPosition: { x: -7.5, y: 2.0, z: -3.4 },
    hitbox: { position: { x: -7.5, y: 0.8, z: -3.4 }, size: { x: 3.4, y: 1.7, z: 3.0 } },
    description:
      "Premier canopy on the left: a plush couch plus two chairs behind the planter divider, overlooking the dance floor.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "m2",
    name: "M2",
    price: 1500,
    capacity: 8,
    category: "canopymid",
    available: true,
    labelPosition: { x: 7.5, y: 2.0, z: -3.4 },
    hitbox: { position: { x: 7.5, y: 0.8, z: -3.4 }, size: { x: 3.4, y: 1.7, z: 3.0 } },
    description:
      "Premier canopy on the right: a plush couch plus two chairs behind the planter divider, overlooking the dance floor.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },

  // ── Canopy End — couch + two chairs, edge of the canopy ───────
  {
    id: "e1",
    name: "E1",
    price: 1000,
    capacity: 8,
    category: "canopyend",
    available: true,
    labelPosition: { x: -7.5, y: 2.0, z: 0.6 },
    hitbox: { position: { x: -7.5, y: 0.8, z: 0.6 }, size: { x: 3.4, y: 1.7, z: 3.0 } },
    description:
      "Left canopy end table — a couch and two chairs opening onto the dance floor and the canopy entrance.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "e2",
    name: "E2",
    price: 1000,
    capacity: 8,
    category: "canopyend",
    available: true,
    labelPosition: { x: 7.5, y: 2.0, z: 0.6 },
    hitbox: { position: { x: 7.5, y: 0.8, z: 0.6 }, size: { x: 3.4, y: 1.7, z: 3.0 } },
    description:
      "Right canopy end table — a couch and two chairs opening onto the dance floor and the canopy entrance.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },

  // ── High Tops — cocktail pedestals across the middle ──────────
  {
    id: "ht1",
    name: "HT1",
    price: 600,
    capacity: 5,
    category: "hightop",
    available: true,
    labelPosition: { x: -5.4, y: 1.95, z: 4.2 },
    hitbox: { position: { x: -5.4, y: 0.75, z: 4.2 }, size: { x: 1.6, y: 1.7, z: 1.6 } },
    description: "Candle-lit high-top by the canopy entrance — standing room for five.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "ht2",
    name: "HT2",
    price: 600,
    capacity: 5,
    category: "hightop",
    available: true,
    labelPosition: { x: -1.8, y: 1.95, z: 4.2 },
    hitbox: { position: { x: -1.8, y: 0.75, z: 4.2 }, size: { x: 1.6, y: 1.7, z: 1.6 } },
    description: "Centre-left high-top, steps from the dance floor.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "ht3",
    name: "HT3",
    price: 600,
    capacity: 5,
    category: "hightop",
    available: true,
    labelPosition: { x: 1.8, y: 1.95, z: 4.2 },
    hitbox: { position: { x: 1.8, y: 0.75, z: 4.2 }, size: { x: 1.6, y: 1.7, z: 1.6 } },
    description: "Centre-right high-top, steps from the dance floor.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "ht4",
    name: "HT4",
    price: 600,
    capacity: 5,
    category: "hightop",
    available: true,
    labelPosition: { x: 5.4, y: 1.95, z: 4.2 },
    hitbox: { position: { x: 5.4, y: 0.75, z: 4.2 }, size: { x: 1.6, y: 1.7, z: 1.6 } },
    description: "Candle-lit high-top by the canopy entrance — standing room for five.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },

  // ── Backside — two-tops along the open-terrace sofa ───────────
  {
    id: "bt1",
    name: "BT1",
    price: 400,
    capacity: 3,
    category: "backside",
    available: true,
    labelPosition: { x: -5.0, y: 1.5, z: 7.9 },
    hitbox: { position: { x: -5.0, y: 0.55, z: 7.9 }, size: { x: 1.9, y: 1.3, z: 1.7 } },
    description: "Open-terrace two-top on the shared sofa run — relaxed and social.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "bt2",
    name: "BT2",
    price: 400,
    capacity: 3,
    category: "backside",
    available: true,
    labelPosition: { x: -1.7, y: 1.5, z: 7.9 },
    hitbox: { position: { x: -1.7, y: 0.55, z: 7.9 }, size: { x: 1.9, y: 1.3, z: 1.7 } },
    description: "Open-terrace two-top on the shared sofa run — relaxed and social.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "bt3",
    name: "BT3",
    price: 400,
    capacity: 3,
    category: "backside",
    available: true,
    labelPosition: { x: 1.7, y: 1.5, z: 7.9 },
    hitbox: { position: { x: 1.7, y: 0.55, z: 7.9 }, size: { x: 1.9, y: 1.3, z: 1.7 } },
    description: "Open-terrace table on the shared sofa run — relaxed and social.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
  {
    id: "bt4",
    name: "BT4",
    price: 400,
    capacity: 3,
    category: "backside",
    available: true,
    labelPosition: { x: 5.0, y: 1.5, z: 7.9 },
    hitbox: { position: { x: 5.0, y: 0.55, z: 7.9 }, size: { x: 1.9, y: 1.3, z: 1.7 } },
    description: "Open-terrace two-top on the shared sofa run — relaxed and social.",
    photos: SECTION_PHOTOS,
    panoramas: SECTION_PANORAMAS,
  },
];

export function getSection(id: string): VenueSection | undefined {
  return sections.find((s) => s.id === id);
}
