"use client";

import { Html } from "@react-three/drei";
import { VenueSection, CATEGORY_META } from "@/types/booking";
import { formatPrice } from "@/lib/availability";

interface Props {
  section: VenueSection;
  soldOut: boolean;
  selected: boolean;
  isMobile: boolean;
  onClick: () => void;
}

/**
 * Floating pill above each section, matching the reference:
 * category name in its color + "FROM $X", or a red SOLD tag.
 * Rendered with drei's <Html>, so it's plain DOM — easy to style.
 */
export function SectionLabel({ section, soldOut, selected, isMobile, onClick }: Props) {
  const meta = CATEGORY_META[section.category];
  const { x, y, z } = section.labelPosition;

  if (soldOut) {
    return (
      <Html position={[x, y, z]} center zIndexRange={[40, 0]}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className="pointer-events-auto select-none font-body font-semibold tracking-[0.22em] text-sold/90 text-[11px] md:text-xs drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] px-3 py-2"
          aria-label={`${section.name} — sold out`}
        >
          SOLD
        </button>
      </Html>
    );
  }

  return (
    <Html position={[x, y, z]} center zIndexRange={[50, 0]}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        aria-label={`${section.name}, ${meta.label}, from ${formatPrice(section.price)}`}
        className={[
          "pointer-events-auto select-none rounded-lg border backdrop-blur-sm transition-transform duration-150",
          "bg-night/80 shadow-[0_4px_16px_rgba(0,0,0,0.7)]",
          selected ? "scale-110 border-cream/70" : "border-white/15 hover:scale-105",
          // Larger touch targets on mobile
          isMobile ? "px-3 py-2 min-w-[64px]" : "px-3.5 py-1.5",
        ].join(" ")}
        style={{ borderColor: selected ? meta.color : undefined }}
      >
        <span
          className="block whitespace-nowrap font-body font-semibold uppercase tracking-[0.14em] text-[11px] md:text-xs leading-tight"
          style={{ color: meta.color }}
        >
          {meta.label}
        </span>
        {/* Simplified labels on mobile: hide the price line */}
        {!isMobile && (
          <span className="block whitespace-nowrap font-body text-cream/90 text-[10px] tracking-wide leading-tight">
            FROM {formatPrice(section.price)}
          </span>
        )}
      </button>
    </Html>
  );
}
