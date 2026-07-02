"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { VENUE_CONFIG } from "@/data/venue";
import { useIsMobile } from "@/lib/useIsMobile";
import { useBookingStore } from "@/store/useBookingStore";
import { TerraceVenue, makeSkyTexture } from "./TerraceVenue";
import { SectionHotspots } from "./SectionHotspots";
import { CameraRig } from "./CameraRig";

function Loader() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 text-cream/80">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-champagne/30 border-t-champagne" />
        <span className="font-body text-xs tracking-[0.3em] uppercase">Loading venue</span>
      </div>
    </Html>
  );
}

export function VenueCanvas() {
  const isMobile = useIsMobile();
  const select = useBookingStore((s) => s.select);
  const selectedId = useBookingStore((s) => s.selectedId);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [userMoved, setUserMoved] = useState(false);
  const cam = VENUE_CONFIG.camera;
  const sky = useMemo(() => makeSkyTexture(), []);

  return (
    <Canvas
      shadows
      // Cap pixel ratio on mobile to keep things smooth
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: cam.position, fov: cam.fov }}
      gl={{ antialias: !isMobile, powerPreference: "high-performance" }}
      onPointerMissed={() => select(null)}
      onPointerDown={() => setUserMoved(true)}
      className="touch-none"
    >
      <primitive object={sky} attach="background" />
      <fog attach="fog" args={["#cfe1ec", 46, 100]} />

      {/* Daytime terrace lighting: soft sky + ground bounce + a warm sun */}
      <hemisphereLight args={["#bfd8ea", "#6f7a55", 0.95]} />
      <ambientLight intensity={0.22} />
      <directionalLight
        castShadow
        position={[16, 24, 12]}
        intensity={2.2}
        color="#fff1da"
        shadow-mapSize-width={isMobile ? 1024 : 2048}
        shadow-mapSize-height={isMobile ? 1024 : 2048}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />

      <Suspense fallback={<Loader />}>
        <TerraceVenue />
      </Suspense>
      <SectionHotspots isMobile={isMobile} />

      <OrbitControls
        ref={controlsRef}
        target={cam.target}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={!userMoved && !selectedId}
        autoRotateSpeed={0.5}
        minDistance={cam.minDistance}
        maxDistance={cam.maxDistance}
        minPolarAngle={cam.minPolarAngle}
        maxPolarAngle={cam.maxPolarAngle}
      />
      <CameraRig controlsRef={controlsRef} />
    </Canvas>
  );
}
