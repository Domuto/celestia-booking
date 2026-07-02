"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { sections } from "@/data/sections";

/**
 * A clean, stylized stand-in venue rendered when no GLB exists yet.
 * Loosely matches the reference floor plan: long bar on the left,
 * DJ platform on the right, curved booths across the floor.
 *
 * Once you drop your Polycam scan into /public/venue this component
 * is skipped automatically. It's also handy as "replacement
 * furniture" reference — each booth is a simple curved sofa + table.
 */

const WOOD = "#8a6842";
const WOOD_DARK = "#5e4527";
const SOFA = "#cfc9bd";
const SEAT = "#8d5f4a";
const BRASS = "#b98c4f";

function CurvedSofa({
  position,
  rotationY = 0,
  radius = 1.15,
}: {
  position: [number, number, number];
  rotationY?: number;
  radius?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Curved backrest */}
      <mesh position={[0, 0.45, 0]}>
        <torusGeometry args={[radius, 0.22, 10, 24, Math.PI * 1.15]} />
        <meshStandardMaterial color={SOFA} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius + 0.18, radius + 0.18, 0.34, 24, 1, false, 0, Math.PI * 1.15]} />
        <meshStandardMaterial color={SOFA} roughness={0.9} />
      </mesh>
      {/* Table */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.06, 20]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 0.3, 10]} />
        <meshStandardMaterial color="#2b2018" roughness={0.6} />
      </mesh>
      {/* Table lamp glow */}
      <mesh position={[0, 0.44, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial
          color="#ffd9a0"
          emissive="#ffb45e"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      {/* Two small ottomans */}
      <mesh position={[0.65, 0.14, 0.55]}>
        <cylinderGeometry args={[0.24, 0.26, 0.28, 14]} />
        <meshStandardMaterial color={SEAT} roughness={0.95} />
      </mesh>
      <mesh position={[-0.65, 0.14, 0.55]}>
        <cylinderGeometry args={[0.24, 0.26, 0.28, 14]} />
        <meshStandardMaterial color={SEAT} roughness={0.95} />
      </mesh>
    </group>
  );
}

export function PlaceholderVenue() {
  const floorShape = useMemo(() => {
    // Slightly angled room silhouette, echoing the reference scan
    const s = new THREE.Shape();
    s.moveTo(-11, -7.5);
    s.lineTo(9.5, -7.5);
    s.lineTo(11, 6.5);
    s.lineTo(2.5, 7.5);
    s.lineTo(2.5, 6.2);
    s.lineTo(-9, 6.2);
    s.lineTo(-11.5, 2);
    s.closePath();
    return s;
  }, []);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <shapeGeometry args={[floorShape]} />
        <meshStandardMaterial color={WOOD} roughness={0.75} metalness={0.05} />
      </mesh>

      {/* Bar — left wall */}
      <group position={[-8.2, 0, -1]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.4, 1.1, 8.5]} />
          <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[-1.3, 1.1, 0]}>
          <boxGeometry args={[0.9, 2.2, 8.5]} />
          <meshStandardMaterial color="#3a2415" roughness={0.6} />
        </mesh>
        {/* Backbar glow */}
        <mesh position={[-1.28, 1.4, 0]}>
          <boxGeometry args={[0.7, 1.2, 7.8]} />
          <meshStandardMaterial
            color="#5a2a1a"
            emissive="#c4562e"
            emissiveIntensity={0.5}
          />
        </mesh>
        {/* Bar stools */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[1.15, 0.35, -3.3 + i * 0.95]}>
            <cylinderGeometry args={[0.22, 0.24, 0.7, 12]} />
            <meshStandardMaterial color={SEAT} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* DJ platform — right side */}
      <group position={[8.3, 0, -3.2]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.6, 1.0, 2.6]} />
          <meshStandardMaterial color="#2e2418" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0.9, 1.3, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.55, 0.16, 10, 24]} />
          <meshStandardMaterial color={BRASS} roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0.9, 0.9, 0.8]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.35, 0.12, 10, 24]} />
          <meshStandardMaterial color={BRASS} roughness={0.3} metalness={0.7} />
        </mesh>
      </group>

      {/* One booth per section, placed from the data file */}
      {sections.map((s, i) => (
        <CurvedSofa
          key={s.id}
          position={[s.hitbox.position.x, 0, s.hitbox.position.z]}
          rotationY={((i % 5) - 2) * 0.5 + (i % 2 === 0 ? Math.PI : 0)}
        />
      ))}

      {/* Surrounding darkness plinth so edges fade to black */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[40, 32]} />
        <meshBasicMaterial color="#060402" />
      </mesh>
    </group>
  );
}
