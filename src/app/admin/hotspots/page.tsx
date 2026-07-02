"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { sections as initialSections } from "@/data/sections";
import { VenueSection, SectionCategory, CATEGORY_META } from "@/types/booking";
import type { AdminMode } from "@/components/admin/AdminCanvas";

const AdminCanvas = dynamic(
  () => import("@/components/admin/AdminCanvas").then((m) => m.AdminCanvas),
  { ssr: false }
);

/**
 * ── Hotspot editor ─────────────────────────────────────────
 * 1. Toggle "Add" and click the floor to drop a new section.
 * 2. Click a marker, drag its arrows to reposition it.
 * 3. Fine-tune position / size / details in the right panel.
 * 4. Export JSON, then paste the array back into
 *    src/data/sections.ts (replace the `sections = [...]` array).
 *
 * Edits live in the browser only — nothing is saved server-side.
 */
export default function HotspotEditorPage() {
  const [draft, setDraft] = useState<VenueSection[]>(() =>
    JSON.parse(JSON.stringify(initialSections))
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<AdminMode>("select");
  const [showExport, setShowExport] = useState(false);
  const [copied, setCopied] = useState(false);

  const selected = useMemo(
    () => draft.find((s) => s.id === selectedId) ?? null,
    [draft, selectedId]
  );

  const update = (id: string, patch: Partial<VenueSection>) =>
    setDraft((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const move = (id: string, pos: { x: number; y: number; z: number }) =>
    setDraft((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const labelYOffset = s.labelPosition.y - s.hitbox.position.y;
        return {
          ...s,
          hitbox: { ...s.hitbox, position: pos },
          labelPosition: { x: pos.x, y: pos.y + labelYOffset, z: pos.z },
        };
      })
    );

  const addAt = (point: { x: number; y: number; z: number }) => {
    const id = `section-${Date.now().toString(36)}`;
    const round = (n: number) => Math.round(n * 10) / 10;
    const pos = { x: round(point.x), y: 0.6, z: round(point.z) };
    const next: VenueSection = {
      id,
      name: `New Section ${draft.length + 1}`,
      price: 500,
      capacity: 8,
      category: "hightop",
      available: true,
      labelPosition: { x: pos.x, y: 2.0, z: pos.z },
      hitbox: { position: pos, size: { x: 2, y: 1.4, z: 2 } },
      description: "",
      photos: [],
    };
    setDraft((prev) => [...prev, next]);
    setSelectedId(id);
    setMode("select");
  };

  const remove = (id: string) => {
    setDraft((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const exportJson = useMemo(() => JSON.stringify(draft, null, 2), [draft]);

  const copy = async () => {
    await navigator.clipboard.writeText(exportJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sections.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const field =
    "w-full rounded-lg border border-white/10 bg-walnut/40 px-3 py-2 font-body text-sm text-cream outline-none focus:border-champagne/60";
  const label = "mb-1 block font-body text-[10px] uppercase tracking-[0.2em] text-smoke";
  const numField = (
    value: number,
    onChange: (n: number) => void,
    step = 0.1
  ) => (
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className={field}
    />
  );

  return (
    <main className="flex h-[100dvh] flex-col bg-night md:flex-row">
      {/* 3D viewport */}
      <div className="relative min-h-0 flex-1">
        <AdminCanvas
          sections={draft}
          selectedId={selectedId}
          mode={mode}
          onSelect={setSelectedId}
          onAddAt={addAt}
          onMove={move}
        />

        {/* Toolbar */}
        <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-espresso/80 px-4 py-2 font-body text-xs uppercase tracking-[0.18em] text-cream/80 backdrop-blur hover:text-champagne"
          >
            ← Site
          </Link>
          <div className="flex overflow-hidden rounded-full border border-white/15 bg-espresso/80 backdrop-blur">
            {(["select", "add"] as AdminMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 font-body text-xs uppercase tracking-[0.18em] transition-colors ${
                  mode === m ? "bg-champagne text-night" : "text-cream/70 hover:text-cream"
                }`}
              >
                {m === "add" ? "+ Add section" : "Select / Move"}
              </button>
            ))}
          </div>
        </div>

        <p className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-4 text-center font-body text-[10px] uppercase tracking-[0.22em] text-smoke/70">
          {mode === "add"
            ? "Click anywhere on the floor to place a new section"
            : "Click a marker to select it, then drag the arrows to move it"}
        </p>
      </div>

      {/* Side panel */}
      <aside className="max-h-[45vh] w-full overflow-y-auto border-t border-white/10 bg-espresso/95 p-4 md:max-h-none md:w-[340px] md:border-l md:border-t-0 md:p-5">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-lg text-cream">Hotspot editor</h1>
          <button
            onClick={() => setShowExport((v) => !v)}
            className="rounded-full bg-champagne px-4 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-night hover:bg-cream"
          >
            {showExport ? "Close" : "Export"}
          </button>
        </div>

        {showExport && (
          <div className="mt-3 rounded-xl border border-white/10 bg-night/60 p-3">
            <p className="mb-2 font-body text-[11px] leading-relaxed text-smoke">
              Copy this array and paste it into{" "}
              <code className="text-champagne">src/data/sections.ts</code> (replace the
              contents of the <code className="text-champagne">sections</code> array).
            </p>
            <textarea
              readOnly
              value={exportJson}
              className="h-44 w-full resize-none rounded-lg border border-white/10 bg-night p-2 font-mono text-[10px] text-cream/80 outline-none"
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={copy}
                className="flex-1 rounded-lg border border-champagne/40 py-2 font-body text-xs uppercase tracking-widest text-champagne hover:bg-champagne/10"
              >
                {copied ? "Copied ✓" : "Copy JSON"}
              </button>
              <button
                onClick={download}
                className="flex-1 rounded-lg border border-white/15 py-2 font-body text-xs uppercase tracking-widest text-cream/80 hover:border-cream/40"
              >
                Download
              </button>
            </div>
          </div>
        )}

        {/* Selected section form */}
        {selected ? (
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <span className={label}>Name</span>
              <input
                className={field}
                value={selected.name}
                onChange={(e) => update(selected.id, { name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={label}>Price ($)</span>
                {numField(selected.price, (n) => update(selected.id, { price: n }), 50)}
              </div>
              <div>
                <span className={label}>Capacity</span>
                {numField(selected.capacity, (n) => update(selected.id, { capacity: Math.max(1, Math.round(n)) }), 1)}
              </div>
            </div>
            <div>
              <span className={label}>Category</span>
              <select
                className={field}
                value={selected.category}
                onChange={(e) => {
                  const category = e.target.value as SectionCategory;
                  update(selected.id, { category });
                }}
              >
                {(Object.keys(CATEGORY_META) as SectionCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className={label}>Position (x / y / z)</span>
              <div className="grid grid-cols-3 gap-2">
                {(["x", "y", "z"] as const).map((axis) =>
                  numField(selected.hitbox.position[axis], (n) =>
                    move(selected.id, { ...selected.hitbox.position, [axis]: n })
                  )
                )}
              </div>
            </div>
            <div>
              <span className={label}>Hitbox size (w / h / d)</span>
              <div className="grid grid-cols-3 gap-2">
                {(["x", "y", "z"] as const).map((axis) =>
                  numField(selected.hitbox.size[axis], (n) =>
                    update(selected.id, {
                      hitbox: {
                        ...selected.hitbox,
                        size: { ...selected.hitbox.size, [axis]: Math.max(0.2, n) },
                      },
                    })
                  )
                )}
              </div>
            </div>
            <div>
              <span className={label}>Label height (y)</span>
              {numField(selected.labelPosition.y, (n) =>
                update(selected.id, {
                  labelPosition: { ...selected.labelPosition, y: n },
                })
              )}
            </div>
            <div>
              <span className={label}>Description</span>
              <textarea
                className={`${field} h-20 resize-none`}
                value={selected.description}
                onChange={(e) => update(selected.id, { description: e.target.value })}
              />
            </div>
            <button
              onClick={() => remove(selected.id)}
              className="rounded-lg border border-sold/40 py-2 font-body text-xs uppercase tracking-widest text-sold hover:bg-sold/10"
            >
              Delete section
            </button>
          </div>
        ) : (
          <p className="mt-4 font-body text-sm leading-relaxed text-smoke">
            Select a marker in the viewport, or switch to <b className="text-cream">＋ Add section</b> and
            click the floor to create one.
          </p>
        )}

        {/* Section list */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className={label}>All sections ({draft.length})</p>
          <div className="flex flex-col gap-1">
            {draft.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left font-body text-sm transition-colors ${
                  selectedId === s.id ? "bg-walnut/70 text-cream" : "text-cream/70 hover:bg-walnut/40"
                }`}
              >
                <span>{s.name}</span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: CATEGORY_META[s.category].color }}
                >
                  {CATEGORY_META[s.category].label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
