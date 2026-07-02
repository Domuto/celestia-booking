"use client";

import { useEffect, useState } from "react";
import { VENUE_CONFIG } from "@/data/venue";

export type ModelResolution =
  | { status: "checking" }
  | { status: "found"; url: string }
  | { status: "missing" };

/**
 * Checks (via HEAD requests) which venue GLB exists in /public:
 *   1. /venue/processed/venue-clean.glb
 *   2. /venue/original/venue-scan.glb
 * If neither exists the scene renders the built-in placeholder venue.
 */
export function useVenueModelUrl(): ModelResolution {
  const [result, setResult] = useState<ModelResolution>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const url of VENUE_CONFIG.modelUrls) {
        try {
          const res = await fetch(url, { method: "HEAD" });
          const type = res.headers.get("content-type") ?? "";
          // Next dev serves an HTML 404 page for missing public files —
          // require a non-HTML OK response before trusting the URL.
          if (res.ok && !type.includes("text/html")) {
            if (!cancelled) setResult({ status: "found", url });
            return;
          }
        } catch {
          // network error — try next candidate
        }
      }
      if (!cancelled) setResult({ status: "missing" });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return result;
}
