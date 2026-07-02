"use client";

import { useState } from "react";
import Link from "next/link";
import { sections } from "@/data/sections";
import type { VenueEvent } from "@/data/events";
import { CATEGORY_META, SectionCategory } from "@/types/booking";
import { isAvailableOn, formatDateLabel } from "@/lib/availability";

/**
 * Header for the 3D floor view: back-to-events, the event name and
 * date, a share button, and the live category legend (counts reflect
 * how many tables are still open on this night).
 */
export function EventHeader({ event }: { event: VenueEvent }) {
  const [copied, setCopied] = useState(false);
  const legend: SectionCategory[] = [
    "djbooth",
    "canopymid",
    "canopyend",
    "hightop",
    "backside",
  ];

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — ignore */
    }
  };

  const openCount = (cat: SectionCategory) =>
    sections.filter((s) => s.category === cat && isAvailableOn(s, event.date)).length;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-2 px-3 pt-3.5 md:pt-5">
      {/* Bar */}
      <div className="pointer-events-auto flex w-full max-w-[620px] items-center justify-between gap-3 rounded-full border border-white/10 bg-espresso/80 px-3 py-2.5 shadow-glow backdrop-blur-md">
        <Link
          href="/"
          aria-label="Back to events"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-cream transition-colors hover:bg-white/[0.13]"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>

        <div className="flex min-w-0 flex-col items-center gap-0.5 leading-tight">
          <span className="max-w-[46vw] truncate font-display text-base tracking-[0.14em] text-cream md:text-lg">
            {event.name}
          </span>
          <span className="font-body text-[11px] uppercase tracking-[0.14em] text-smoke">
            {formatDateLabel(event.date)}
          </span>
        </div>

        <button
          onClick={share}
          aria-label="Copy event link"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-cream transition-colors hover:bg-white/[0.13]"
        >
          {copied ? (
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="#84cd6e" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
              <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
            </svg>
          )}
        </button>
      </div>

      {/* Legend */}
      <div className="pointer-events-auto flex max-w-[94vw] flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-white/10 bg-espresso/70 px-4 py-1.5 backdrop-blur-md md:gap-x-5 md:px-6">
        {legend.map((cat) => (
          <span key={cat} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: CATEGORY_META[cat].color, boxShadow: `0 0 8px ${CATEGORY_META[cat].color}` }}
            />
            <span className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-cream/85 md:text-xs">
              {CATEGORY_META[cat].label}
            </span>
            <span className="font-body text-[10px] tabular-nums text-smoke md:text-xs">
              {openCount(cat)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
