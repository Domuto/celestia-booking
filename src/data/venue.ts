/**
 * Venue-wide configuration. Adjust these after dropping in your
 * Polycam scan if the scale or default camera framing feels off.
 */
export const VENUE_CONFIG = {
  /** Load order — first file that exists wins. */
  modelUrls: [
    "/venue/processed/venue-clean.glb",
    "/venue/original/venue-scan.glb",
  ],

  /**
   * Applied to the loaded GLB. Polycam exports are usually in meters
   * and roughly correct, but if your scan appears tiny or huge, tune
   * scale here instead of editing every section coordinate.
   */
  model: {
    scale: 1,
    position: { x: 0, y: 0, z: 0 } as const,
    rotationY: 0,
  },

  camera: {
    /** Default overview position — elevated 3/4 across the whole deck. */
    position: [12, 15, 22] as [number, number, number],
    target: [0, 1, -0.5] as [number, number, number],
    fov: 45,
    /** How far users can zoom. */
    minDistance: 7,
    maxDistance: 56,
    /** Vertical tilt limits (radians from straight-down). */
    minPolarAngle: 0.2,
    maxPolarAngle: 1.45,
  },

  /** How close the camera glides when a section is selected. */
  focusDistance: 10,
};
