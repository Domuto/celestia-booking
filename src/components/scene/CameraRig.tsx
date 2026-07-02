"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useBookingStore } from "@/store/useBookingStore";
import { getSection } from "@/data/sections";
import { VENUE_CONFIG } from "@/data/venue";

/**
 * When a section is selected the camera glides slightly closer to
 * it; on deselect it eases back to the overview. Runs alongside
 * OrbitControls by lerping the controls' target and camera position.
 */
export function CameraRig({
  controlsRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const selectedId = useBookingStore((s) => s.selectedId);
  const goalTarget = useRef(new THREE.Vector3(...VENUE_CONFIG.camera.target));
  const goalPos = useRef(new THREE.Vector3(...VENUE_CONFIG.camera.position));
  const settling = useRef(0);
  const lastSelected = useRef<string | null>(null);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (selectedId !== lastSelected.current) {
      lastSelected.current = selectedId;
      settling.current = 1; // start a glide

      if (selectedId) {
        const s = getSection(selectedId);
        if (s) {
          const p = s.hitbox.position;
          goalTarget.current.set(p.x, 0.5, p.z);
          // Keep the current viewing direction, just move closer
          const dir = state.camera.position
            .clone()
            .sub(controls.target)
            .normalize();
          goalPos.current
            .copy(goalTarget.current)
            .add(dir.multiplyScalar(VENUE_CONFIG.focusDistance));
          goalPos.current.y = Math.max(goalPos.current.y, 6);
        }
      } else {
        goalTarget.current.set(...VENUE_CONFIG.camera.target);
        goalPos.current.set(...VENUE_CONFIG.camera.position);
      }
    }

    // Glide for ~1.2s after each change, then hand control back
    if (settling.current > 0) {
      settling.current = Math.max(0, settling.current - delta / 1.2);
      const t = 1 - Math.pow(settling.current, 2); // ease-out
      const speed = 0.08 + t * 0.04;
      controls.target.lerp(goalTarget.current, speed);
      state.camera.position.lerp(goalPos.current, speed);
      controls.update();
    }
  });

  return null;
}
