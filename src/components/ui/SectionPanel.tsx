"use client";

import { useState } from "react";
import Link from "next/link";
import { useBookingStore } from "@/store/useBookingStore";
import { getSection } from "@/data/sections";
import { getEvent } from "@/data/events";
import { CATEGORY_META } from "@/types/booking";
import { isAvailableOn, formatPrice, formatDateLabel } from "@/lib/availability";
import { useIsMobile } from "@/lib/useIsMobile";

function Photo({ src, alt }: { src: string; alt: string }) {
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
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-36 shrink-0 rounded-lg object-cover"
    />
  );
}

export function SectionPanel() {
  const isMobile = useIsMobile();
  const { selectedId, select, date, eventId } = useBookingStore();
  const section = selectedId ? getSection(selectedId) : undefined;
  const event = eventId ? getEvent(eventId) : undefined;
  if (!section) return null;

  const meta = CATEGORY_META[section.category];
  const available = isAvailableOn(section, date);
  const photos = section.photos.length > 0 ? section.photos : [""];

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

      {/* Photos */}
      <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
        {photos.map((src, i) => (
          <Photo key={i} src={src} alt={`${section.name} photo ${i + 1}`} />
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

  if (isMobile) {
    // Bottom sheet
    return (
      <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 max-h-[72vh] animate-rise overflow-y-auto rounded-t-3xl border-t border-white/10 bg-espresso/95 p-5 pb-8 shadow-panel backdrop-blur-xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" aria-hidden />
        {inner}
      </div>
    );
  }

  // Desktop side panel
  return (
    <div className="pointer-events-auto absolute right-6 top-1/2 z-30 w-[380px] -translate-y-1/2 animate-fadeIn rounded-2xl border border-white/10 bg-espresso/90 p-6 shadow-panel backdrop-blur-xl">
      {inner}
    </div>
  );
}
