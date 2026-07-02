export type SectionCategory =
  | "djbooth"
  | "canopymid"
  | "canopyend"
  | "hightop"
  | "backside";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface VenueSection {
  /** Unique id, used in URLs — keep it URL-safe (lowercase, dashes). */
  id: string;
  /** Display name shown in labels and the details panel. */
  name: string;
  /** Minimum spend / price in dollars. */
  price: number;
  /** Max guests. */
  capacity: number;
  category: SectionCategory;
  /**
   * Base availability. Sections with `available: false` are always
   * sold; open sections may still show as sold on specific dates
   * (see src/lib/availability.ts).
   */
  available: boolean;
  /** Where the floating label hovers, in venue/world coordinates. */
  labelPosition: Vec3;
  /** Center of the invisible clickable hitbox. */
  hitbox: {
    position: Vec3;
    /** Width / height / depth of the hitbox in world units. */
    size: Vec3;
  };
  description: string;
  /** Paths under /public, e.g. "/venue/images/booth-1.jpg". Missing files show a styled placeholder. */
  photos: string[];
  /** Optional panorama images shown when browsing via the 3D model picker. */
  panoramas?: string[];
}

export const CATEGORY_META: Record<
  SectionCategory,
  { label: string; color: string; tailwind: string }
> = {
  djbooth: { label: "DJ Booth", color: "#e9b64d", tailwind: "text-gold" },
  canopymid: { label: "Canopy Middle", color: "#63c5f7", tailwind: "text-diamond" },
  canopyend: { label: "Canopy End", color: "#84cd6e", tailwind: "text-prestige" },
  hightop: { label: "High Top", color: "#d8b471", tailwind: "text-champagne" },
  backside: { label: "Backside", color: "#a89c8a", tailwind: "text-smoke" },
};
