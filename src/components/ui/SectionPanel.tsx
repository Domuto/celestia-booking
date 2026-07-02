"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { Canvas, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useBookingStore } from "@/store/useBookingStore";
import { getSection } from "@/data/sections";
import { getEvent } from "@/data/events";
import { CATEGORY_META } from "@/types/booking";
import { isAvailableOn, formatPrice, formatDateLabel } from "@/lib/availability";
import { useIsMobile } from "@/lib/useIsMobile";

type MediaMode = "photos" | "panoramas";

function PanoramaSphere({ src }: { src: string }) {
  const texture = useLoader(THREE.TextureLoader, src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = -1;
  return (
    <mesh>
      <sphereGeometry args={[40, 72, 72]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

function Photo({
  src,
  alt,
  interactive = false,
  onClick,
}: {
  src: string;
  alt: string;
  interactive?: boolean;
  onClick?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="flex aspect-[4/3] w-36 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-walnut/60">
        <span className="font-body text-[10px] uppercase tracking-[0.2em] text-smoke">
          Photo
        </span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onClick={interactive ? onClick : undefined}
      onError={() => setFailed(true)}
      className={[
        "aspect-[4/3] w-36 shrink-0 rounded-lg object-cover",
        interactive ? "cursor-pointer border border-champagne/25 transition hover:border-champagne/55" : "",
      ].join(" ")}
    />
  );
}

export function SectionPanel({ mediaMode = "photos" }: { mediaMode?: MediaMode }) {
  const isMobile = useIsMobile();
  const { selectedId, select, date, eventId } = useBookingStore();
  const [activePanorama, setActivePanorama] = useState<string | null>(null);
  const section = selectedId ? getSection(selectedId) : undefined;
  const event = eventId ? getEvent(eventId) : undefined;
  useEffect(() => {
    setActivePanorama(null);
  }, [selectedId, mediaMode]);
  if (!section) return null;

  const meta = CATEGORY_META[section.category];
  const available = isAvailableOn(section, date);
  const mediaSource = mediaMode === "panoramas" ? (section.panoramas ?? section.photos) : section.photos;
  const photos = mediaSource.length > 0 ? mediaSource : [""];

  const inner = (
    <>
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className="font-body text-[11px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: meta.color }}
          >
            {meta.label}
          </p>
          <h2 className="mt-1 font-display text-2xl text-cream md:text-3xl">
            {section.name}
          </h2>
          {event && (
            <p className="mt-1 font-body text-xs tracking-[0.08em] text-cream/50">
              {event.name} · {formatDateLabel(date)}
            </p>
          )}
        </div>
        <button
          onClick={() => select(null)}
          aria-label="Close details"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-cream/70 transition-colors hover:border-champagne/50 hover:text-champagne"
        >
          ✕
        </button>
      </div>

      {/* Facts */}
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        <div>
          <p className="font-body text-[10px] uppercase tracking-[0.24em] text-smoke">
            Minimum
          </p>
          <p className="font-display text-xl text-champagne">
            {formatPrice(section.price)}
          </p>
        </div>
        <div>
          <p className="font-body text-[10px] uppercase tracking-[0.24em] text-smoke">
            Guests
          </p>
          <p className="font-display text-xl text-cream">
            Up to {section.capacity}
          </p>
        </div>
        <div>
          <p className="font-body text-[10px] uppercase tracking-[0.24em] text-smoke">
            {formatDateLabel(date)}
          </p>
          <p
            className="font-display text-xl"
            style={{ color: available ? "#84cd6e" : "#e88a8a" }}
          >
            {available ? "Available" : "Sold out"}
          </p>
        </div>
      </div>

      {/* Description */}
      <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-cream/75">
        {section.description}
      </p>

      {/* Photos / panoramas */}
      <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
        {photos.map((src, i) => (
          <Photo
            key={i}
            src={src}
            alt={`${section.name} ${mediaMode === "panoramas" ? "panorama" : "photo"} ${i + 1}`}
            interactive={mediaMode === "panoramas"}
            onClick={() => {
              if (mediaMode === "panoramas" && src) setActivePanorama(src);
            }}
          />
        ))}
      </div>

      {/* Reserve */}
      {available ? (
        <Link
          href={`/book/${section.id}?date=${date}${event ? `&event=${event.id}` : ""}`}
          className="mt-5 block rounded-full bg-champagne px-8 py-3.5 text-center font-body text-sm font-semibold uppercase tracking-[0.24em] text-night transition-all hover:bg-cream hover:shadow-glow"
        >
          Reserve {section.name}
        </Link>
      ) : (
        <div className="mt-5 rounded-full border border-white/10 px-8 py-3.5 text-center font-body text-sm uppercase tracking-[0.24em] text-smoke">
          Sold out on this date
        </div>
      )}
    </>
  );

  const panel = isMobile ? (
    <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 max-h-[72vh] animate-rise overflow-y-auto rounded-t-3xl border-t border-white/10 bg-espresso/95 p-5 pb-8 shadow-panel backdrop-blur-xl">
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" aria-hidden />
      {inner}
    </div>
  ) : (
    <div className="pointer-events-auto absolute right-6 top-1/2 z-30 w-[380px] -translate-y-1/2 animate-fadeIn rounded-2xl border border-white/10 bg-espresso/90 p-6 shadow-panel backdrop-blur-xl">
      {inner}
    </div>
  );

  return (
    <>
      {panel}
      {activePanorama && (
        <div className="pointer-events-auto fixed inset-0 z-50 bg-night/95 backdrop-blur-sm">
          <button
            onClick={() => setActivePanorama(null)}
            aria-label="Close panorama demo"
            className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/30 px-4 py-2 font-body text-xs uppercase tracking-[0.2em] text-cream"
          >
            Close
          </button>
          <div className="absolute left-4 top-4 z-10 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-body text-[10px] uppercase tracking-[0.2em] text-cream/90">
            3D Panorama Demo
          </div>
          <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }}>
            <Suspense fallback={null}>
              <PanoramaSphere src={activePanorama} />
            </Suspense>
            <OrbitControls enablePan={false} rotateSpeed={-0.32} />
          </Canvas>
        </div>
      )}
    </>
  );
}
