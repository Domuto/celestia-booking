"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { VENUE_CONFIG } from "@/data/venue";

/**
 * Renders the Polycam GLB. The model is auto-centered so its
 * footprint sits on the origin with the floor at y = 0 — meaning
 * your hotspot coordinates stay meaningful even if the scan's own
 * origin is somewhere random (Polycam scans usually are).
 *
 * Tune VENUE_CONFIG.model (scale / rotation) in src/data/venue.ts
 * if the scan comes in at the wrong size or orientation.
 */
export function VenueModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  const prepared = useMemo(() => {
    const clone = scene.clone(true);
    clone.scale.setScalar(VENUE_CONFIG.model.scale);
    clone.rotation.y = VENUE_CONFIG.model.rotationY;
    clone.updateMatrixWorld(true);

    // Center on origin, floor at y=0
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    clone.position.x += -center.x + VENUE_CONFIG.model.position.x;
    clone.position.z += -center.z + VENUE_CONFIG.model.position.z;
    clone.position.y += -box.min.y + VENUE_CONFIG.model.position.y;

    // Scan meshes: render both sides (Polycam shells are often thin)
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m) (m as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
        });
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={prepared} />;
}
