"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getSection } from "@/data/sections";
import { useBookingStore } from "@/store/useBookingStore";

interface Props {
  eventId: string;
  date: string;
}

interface MapMessage {
  type?: string;
  sectionId?: string;
}

/**
 * Embeds the static Celestia map and bridges SVG clicks into the booking store.
 */
export function VipMapPicker({ eventId, date }: Props) {
  const select = useBookingStore((s) => s.select);
  const router = useRouter();

  const src = useMemo(() => {
    const p = new URLSearchParams({ embed: "1", event: eventId, date });
    return `/celestia-vip-map.html?${p.toString()}`;
  }, [eventId, date]);

  useEffect(() => {
    const onMessage = (evt: MessageEvent<MapMessage>) => {
      if (evt.origin !== window.location.origin) return;
      if (!evt.data || typeof evt.data !== "object") return;

      if (evt.data.type === "celestia-map-select") {
        const id = (evt.data.sectionId ?? "").toLowerCase();
        if (getSection(id)) select(id);
      }

      if (evt.data.type === "celestia-map-request") {
        const id = (evt.data.sectionId ?? "").toLowerCase();
        if (getSection(id)) {
          router.push(`/book/${id}?date=${date}&event=${eventId}`);
        }
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [date, eventId, router, select]);

  return (
    <div className="h-full w-full bg-[#efe9df] pt-[182px] md:pt-[198px]">
      <iframe
        title="Celestia VIP map"
        src={src}
        className="h-[calc(100dvh-182px)] w-full border-0 md:h-[calc(100dvh-198px)]"
      />
    </div>
  );
}
