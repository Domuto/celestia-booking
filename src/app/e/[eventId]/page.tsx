"use client";

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { getEvent } from "@/data/events";
import { useBookingStore } from "@/store/useBookingStore";
import { EventHeader } from "@/components/ui/EventHeader";
import { SectionPanel } from "@/components/ui/SectionPanel";
import { VipMapPicker } from "@/components/map/VipMapPicker";
import { Vip3DPicker } from "@/components/map/Vip3DPicker";

export default function EventFloorPage() {
  const params = useParams<{ eventId: string }>();
  const event = getEvent(params.eventId);
  const setEvent = useBookingStore((s) => s.setEvent);
  const [pickerMode, setPickerMode] = useState<"3d" | "map">("3d");

  useEffect(() => {
    if (event) setEvent(event.id, event.date);
  }, [event, setEvent]);

  if (!event) notFound();

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-night">
      {pickerMode === "3d" ? (
        <Vip3DPicker eventId={event.id} date={event.date} />
      ) : (
        <VipMapPicker eventId={event.id} date={event.date} />
      )}
      <EventHeader event={event} />

      <div className="pointer-events-none absolute inset-x-0 top-[132px] z-20 flex justify-center px-3 md:top-[146px]">
        <div className="pointer-events-auto inline-flex rounded-full border border-white/10 bg-espresso/80 p-1 shadow-glow backdrop-blur-md">
          <button
            onClick={() => setPickerMode("3d")}
            className={[
              "rounded-full px-4 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors md:text-xs",
              pickerMode === "3d" ? "bg-champagne text-night" : "text-cream/80 hover:text-cream",
            ].join(" ")}
            aria-pressed={pickerMode === "3d"}
          >
            3D Model
          </button>
          <button
            onClick={() => setPickerMode("map")}
            className={[
              "rounded-full px-4 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors md:text-xs",
              pickerMode === "map" ? "bg-champagne text-night" : "text-cream/80 hover:text-cream",
            ].join(" ")}
            aria-pressed={pickerMode === "map"}
          >
            VIP Map
          </button>
        </div>
      </div>
      <SectionPanel mediaMode={pickerMode === "3d" ? "panoramas" : "photos"} />

      {pickerMode === "3d" && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-center">
          <p className="font-body text-[10px] uppercase tracking-[0.28em] text-smoke/70 md:text-xs">
            Drag to look · Scroll or pinch to zoom · Tap a table to book
          </p>
        </div>
      )}
    </main>
  );
}
