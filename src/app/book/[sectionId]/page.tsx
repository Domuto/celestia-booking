"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { getSection } from "@/data/sections";
import { getEvent } from "@/data/events";
import { CATEGORY_META } from "@/types/booking";
import { formatPrice, formatDateLabel } from "@/lib/availability";

/**
 * Mock booking page. No payment or backend — it collects the guest's
 * details and shows a confirmation screen. Swap the `submit` handler
 * for a real API call (Stripe, Postscript, Resend…) when you're ready.
 */
export default function BookPage() {
  const params = useParams<{ sectionId: string }>();
  const search = useSearchParams();
  const date = search.get("date") ?? new Date().toISOString().slice(0, 10);
  const event = getEvent(search.get("event") ?? "");
  const backHref = event ? `/e/${event.id}` : "/";
  const section = getSection(params.sectionId);

  const [form, setForm] = useState({ name: "", email: "", phone: "", guests: "2" });
  const [confirmed, setConfirmed] = useState(false);

  if (!section) {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-night px-6 text-center">
        <h1 className="font-display text-3xl text-cream">Section not found</h1>
        <Link href="/" className="font-body text-sm uppercase tracking-[0.2em] text-champagne underline-offset-4 hover:underline">
          Back to the floor plan
        </Link>
      </main>
    );
  }

  const meta = CATEGORY_META[section.category];

  const field =
    "w-full rounded-xl border border-white/10 bg-walnut/40 px-4 py-3.5 font-body text-sm text-cream placeholder:text-smoke/60 outline-none transition-colors focus:border-champagne/60";

  const submit = () => {
    if (!form.name || !form.email) return;
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-5 bg-night px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-champagne/40 text-2xl text-champagne shadow-glow">
          ✓
        </div>
        <h1 className="font-display text-3xl text-cream md:text-4xl">Request received</h1>
        <p className="max-w-sm font-body text-sm leading-relaxed text-cream/70">
          {section.name} is being held for {form.name} on {formatDateLabel(date)}
          {event ? ` for ${event.name}` : ""}. A confirmation will be sent to {form.email}. (Demo — no real booking was made.)
        </p>
        <Link
          href={backHref}
          className="mt-2 rounded-full bg-champagne px-8 py-3 font-body text-sm font-semibold uppercase tracking-[0.22em] text-night transition-colors hover:bg-cream"
        >
          Back to venue
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] bg-night px-5 py-10 md:py-16">
      <div className="mx-auto max-w-lg">
        <Link
          href={backHref}
          className="font-body text-xs uppercase tracking-[0.24em] text-smoke transition-colors hover:text-champagne"
        >
          ← Back to floor plan
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-espresso/70 p-6 backdrop-blur md:p-8">
          <p
            className="font-body text-[11px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: meta.color }}
          >
            {meta.label}{event ? ` · ${event.name}` : ""} · {formatDateLabel(date)}
          </p>
          <h1 className="mt-1 font-display text-3xl text-cream md:text-4xl">
            {section.name}
          </h1>
          <p className="mt-2 font-body text-sm text-cream/70">
            Minimum {formatPrice(section.price)} · up to {section.capacity} guests
          </p>

          <div className="mt-6 flex flex-col gap-3.5">
            <input
              className={field}
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              className={field}
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className={field}
              placeholder="Phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div>
              <label className="mb-1.5 block font-body text-[10px] uppercase tracking-[0.24em] text-smoke">
                Party size
              </label>
              <select
                className={field}
                value={form.guests}
                onChange={(e) => setForm({ ...form, guests: e.target.value })}
              >
                {Array.from({ length: section.capacity }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "guest" : "guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={submit}
            disabled={!form.name || !form.email}
            className="mt-6 w-full rounded-full bg-champagne px-8 py-4 font-body text-sm font-semibold uppercase tracking-[0.24em] text-night transition-all enabled:hover:bg-cream enabled:hover:shadow-glow disabled:opacity-40"
          >
            Confirm reservation
          </button>
          <p className="mt-3 text-center font-body text-[11px] text-smoke">
            No payment collected — this is a demo booking flow.
          </p>
        </div>
      </div>
    </main>
  );
}
