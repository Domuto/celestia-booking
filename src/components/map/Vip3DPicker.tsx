"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getSection } from "@/data/sections";
import { useBookingStore } from "@/store/useBookingStore";

interface Props {
  eventId: string;
  date: string;
}

interface ModelMessage {
  type?: string;
  sectionId?: string | null;
}

/**
 * Embeds the HTML 3D terrace model and relays table picks into the app store.
 */
export function Vip3DPicker({ eventId, date }: Props) {
  const select = useBookingStore((s) => s.select);
  const router = useRouter();

  const src = useMemo(() => {
    const p = new URLSearchParams({ embed: "1", event: eventId, date });
    return `/celestia-terrace-vip-3d.html?${p.toString()}`;
  }, [eventId, date]);

  useEffect(() => {
    const onMessage = (evt: MessageEvent<ModelMessage>) => {
      if (evt.origin !== window.location.origin) return;
      if (!evt.data || typeof evt.data !== "object") return;

      if (evt.data.type === "celestia-3d-select") {
        const raw = evt.data.sectionId;
        if (!raw) {
          select(null);
          return;
        }
        const id = raw.toLowerCase();
        if (getSection(id)) select(id);
      }

      if (evt.data.type === "celestia-3d-request") {
        const raw = evt.data.sectionId;
        if (!raw) return;
        const id = raw.toLowerCase();
        if (getSection(id)) {
          router.push(`/book/${id}?date=${date}&event=${eventId}`);
        }
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [date, eventId, router, select]);

  return (
    <iframe
      title="Celestia terrace 3D"
      src={src}
      className="h-full w-full border-0"
    />
  );
}
