"use client";

import { useRef } from "react";
import { VENUE_NAME, sections } from "@/data/sections";
import { CATEGORY_META, SectionCategory } from "@/types/booking";
import { useBookingStore } from "@/store/useBookingStore";
import { formatDateLabel } from "@/lib/availability";

/** Capacity shown in the legend = max capacity found per category. */
function capacityFor(category: SectionCategory): number {
  return sections
    .filter((s) => s.category === category)
    .reduce((max, s) => Math.max(max, s.capacity), 0);
}

export function TopBar() {
  const { date, setDate } = useBookingStore();
  const dateInputRef = useRef<HTMLInputElement>(null);

  const legend: SectionCategory[] = [
    "djbooth",
    "canopymid",
    "canopyend",
    "hightop",
    "backside",
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-2 px-4 pt-4 md:pt-6">
      {/* Name + date pill */}
      <div className="pointer-events-auto flex items-center gap-4 rounded-full border border-white/10 bg-espresso/80 px-5 py-2.5 shadow-glow backdrop-blur-md md:gap-6 md:px-8 md:py-3">
        <h1 className="font-display text-base tracking-[0.18em] text-cream md:text-xl">
          {VENUE_NAME}
        </h1>
        <span className="text-champagne/70" aria-hidden>
          ✦
        </span>
        <button
          onClick={() => dateInputRef.current?.showPicker?.() ?? dateInputRef.current?.click()}
          className="relative font-body text-sm font-medium tracking-[0.18em] text-cream/90 transition-colors hover:text-champagne md:text-base"
          aria-label="Change date"
        >
          {formatDateLabel(date)}
          <input
            ref={dateInputRef}
            type="date"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Select a date"
          />
        </button>
      </div>

      {/* Category legend */}
      <div className="pointer-events-auto flex items-center gap-4 rounded-full border border-white/10 bg-espresso/70 px-4 py-1.5 backdrop-blur-md md:gap-6 md:px-6">
        {legend.map((cat) => (
          <span key={cat} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: CATEGORY_META[cat].color }}
            />
            <span className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-cream/85 md:text-xs">
              {CATEGORY_META[cat].label}
            </span>
            <span className="flex items-center gap-0.5 font-body text-[10px] text-smoke md:text-xs">
              <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current" aria-hidden>
                <circle cx="12" cy="7" r="4" />
                <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
              </svg>
              {capacityFor(cat)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
