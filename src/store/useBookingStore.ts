"use client";

import { create } from "zustand";

interface BookingState {
  /** ISO date string (yyyy-mm-dd) currently being browsed. */
  date: string;
  /** id of the event/night being booked, or null on the landing page. */
  eventId: string | null;
  /** id of the selected section, or null. */
  selectedId: string | null;
  /** id of the hovered section (desktop hover highlight). */
  hoveredId: string | null;
  setDate: (date: string) => void;
  /** Enter an event: sets the night's id and date together. */
  setEvent: (id: string, date: string) => void;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
}

function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const useBookingStore = create<BookingState>((set) => ({
  date: todayISO(),
  eventId: null,
  selectedId: null,
  hoveredId: null,
  setDate: (date) => set({ date, selectedId: null }),
  setEvent: (eventId, date) => set({ eventId, date, selectedId: null }),
  select: (id) => set({ selectedId: id }),
  hover: (id) => set({ hoveredId: id }),
}));
