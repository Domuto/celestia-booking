"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, TransformControls, Html, Grid } from "@react-three/drei";
import { VenueSection, CATEGORY_META } from "@/types/booking";
import { TerraceVenue, makeSkyTexture } from "@/components/scene/TerraceVenue";

export type AdminMode = "select" | "add";

interface AdminCanvasProps {
  sections: VenueSection[];
  selectedId: string | null;
  mode: AdminMode;
  onSelect: (id: string | null) => void;
  onAddAt: (point: { x: number; y: number; z: number }) => void;
  onMove: (id: string, pos: { x: number; y: number; z: number }) => void;
}

function Marker({
  section,
  selected,
  onSelect,
  onMove,
}: {
  section: VenueSection;
  selected: boolean;
  onSelect: () => void;
  onMove: (pos: { x: number; y: number; z: number }) => void;
}) {
  const meta = CATEGORY_META[section.category];
  const groupRef = useRef<THREE.Group>(null);
  const { position: p, size } = section.hitbox;

  // Keep the draggable group in sync when position is edited via the form
  useEffect(() => {
    groupRef.current?.position.set(p.x, p.y, p.z);
  }, [p.x, p.y, p.z]);

  const box = (
    <group ref={groupRef} position={[p.x, p.y, p.z]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <boxGeometry args={[size.x, size.y, size.z]} />
        <meshBasicMaterial
          color={meta.color}
          transparent
          opacity={selected ? 0.4 : 0.18}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[size.x, size.y, size.z]} />
        <meshBasicMaterial color={meta.color} wireframe transparent opacity={0.6} />
      </mesh>
      <Html position={[0, size.y / 2 + 0.5, 0]} center zIndexRange={[30, 0]}>
        <button
          onClick={onSelect}
          className="pointer-events-auto whitespace-nowrap rounded-md border border-white/20 bg-night/85 px-2 py-1 font-body text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: meta.color }}
        >
          {section.name}
        </button>
      </Html>
    </group>
  );

  if (!selected) return box;

  return (
    <>
      {box}
      <TransformControls
        object={groupRef as unknown as React.MutableRefObject<THREE.Object3D>}
        mode="translate"
        size={0.8}
        onObjectChange={() => {
          const g = groupRef.current;
          if (g) onMove({ x: g.position.x, y: g.position.y, z: g.position.z });
        }}
      />
    </>
  );
}

export function AdminCanvas({
  sections,
  selectedId,
  mode,
  onSelect,
  onAddAt,
  onMove,
}: AdminCanvasProps) {
  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (mode !== "add") return;
    e.stopPropagation();
    onAddAt({ x: e.point.x, y: 0.6, z: e.point.z });
  };
  const sky = useMemo(() => makeSkyTexture(), []);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 16, 13], fov: 42 }}
      gl={{ antialias: true }}
      onPointerMissed={() => onSelect(null)}
      className="touch-none"
    >
      <primitive object={sky} attach="background" />
      <hemisphereLight args={["#bfd8ea", "#6f7a55", 0.95]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[16, 24, 12]} intensity={1.8} color="#fff1da" />

      <Suspense fallback={null}>
        <TerraceVenue />
      </Suspense>

      {/* Invisible click-catcher plane for placing new sections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} onClick={handleFloorClick}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Reference grid to judge distances */}
      <Grid
        position={[0, 0.01, 0]}
        args={[40, 40]}
        cellColor="#3a2c1c"
        sectionColor="#5c4629"
        fadeDistance={38}
        infiniteGrid
      />

      {sections.map((s) => (
        <Marker
          key={s.id}
          section={s}
          selected={selectedId === s.id}
          onSelect={() => onSelect(s.id)}
          onMove={(pos) => onMove(s.id, pos)}
        />
      ))}

      <OrbitControls makeDefault enableDamping dampingFactor={0.08} maxPolarAngle={1.35} />
    </Canvas>
  );
}
