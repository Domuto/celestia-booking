"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { sections } from "@/data/sections";
import { CATEGORY_META, VenueSection } from "@/types/booking";
import { useBookingStore } from "@/store/useBookingStore";
import { isAvailableOn } from "@/lib/availability";
import { SectionLabel } from "./SectionLabel";

/**
 * Because the Polycam scan is one big mesh, every reservable area
 * gets an INVISIBLE box hitbox floating over it (positions come
 * from src/data/sections.ts). Clicks hit the box, not the scan —
 * so nothing inside the GLB ever needs to be separated or named.
 */

function Hotspot({
  section,
  soldOut,
  isMobile,
}: {
  section: VenueSection;
  soldOut: boolean;
  isMobile: boolean;
}) {
  const { selectedId, select, hover, hoveredId } = useBookingStore();
  const selected = selectedId === section.id;
  const hovered = hoveredId === section.id;
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const meta = CATEGORY_META[section.category];

  const { position: p, size } = section.hitbox;

  // Animated highlight ring under the section
  useFrame((state) => {
    if (!ringRef.current || !ringMat.current) return;
    const active = selected || hovered;
    const target = active ? (soldOut ? 0.25 : 0.85) : 0;
    ringMat.current.opacity = THREE.MathUtils.lerp(ringMat.current.opacity, target, 0.15);
    if (selected) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.04;
      ringRef.current.scale.setScalar(pulse);
    } else {
      ringRef.current.scale.setScalar(1);
    }
  });

  const radius = Math.max(size.x, size.z) * 0.62;

  return (
    <group>
      {/* Invisible clickable volume */}
      <mesh
        position={[p.x, p.y, p.z]}
        onClick={(e) => {
          e.stopPropagation();
          select(selected ? null : section.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hover(section.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hover(null);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Larger touch volumes on mobile */}
        <boxGeometry
          args={[
            size.x * (isMobile ? 1.3 : 1),
            size.y,
            size.z * (isMobile ? 1.3 : 1),
          ]}
        />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Highlight ring on the floor */}
      <mesh
        ref={ringRef}
        position={[p.x, 0.18, p.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[radius * 0.82, radius, 40]} />
        <meshBasicMaterial
          ref={ringMat}
          color={meta.color}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <SectionLabel
        section={section}
        soldOut={soldOut}
        selected={selected}
        isMobile={isMobile}
        onClick={() => select(selected ? null : section.id)}
      />
    </group>
  );
}

export function SectionHotspots({ isMobile }: { isMobile: boolean }) {
  const date = useBookingStore((s) => s.date);
  return (
    <group>
      {sections.map((s) => (
        <Hotspot
          key={s.id}
          section={s}
          soldOut={!isAvailableOn(s, date)}
          isMobile={isMobile}
        />
      ))}
    </group>
  );
}
