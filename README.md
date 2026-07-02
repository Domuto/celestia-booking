# Axel Beca — 3D Venue Booking

A dark, luxury nightclub-style booking site: a top-down 3D view of the venue with floating, clickable section labels (Diamond / Prestige / Gold / Sold), date selection, a details panel with photos and pricing, a mock reservation flow, and a built-in admin editor for positioning hotspots over your Polycam scan.

Built with **Next.js 14 (App Router) · TypeScript · Three.js / React Three Fiber · Tailwind CSS**. Deploys to Vercel with zero config.

---

## 1. Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000

The site works immediately — before you add your scan it renders a built-in placeholder venue (bar, DJ platform, curved booths) so you can develop and demo right away.

| Route | What it is |
|---|---|
| `/` | The booking experience |
| `/admin/hotspots` | Hotspot editor — position labels/hitboxes over your model |
| `/book/[sectionId]` | Mock booking page (no payment, no backend) |

---

## 2. Adding your Polycam scan

Drop files into these folders (names matter):

```
public/
  venue/
    original/
      venue-scan.glb      ← your raw Polycam export
    processed/
      venue-clean.glb     ← (optional) your repaired/decimated version
    panoramas/            ← 360 photos
    videos/               ← venue videos
    images/               ← booth/section photos used in the details panel
```

**Load order:** the site tries `processed/venue-clean.glb` first, falls back to `original/venue-scan.glb`, and finally to the placeholder venue. No code changes needed — just add the file and refresh.

### Inspect the scan

```bash
npm run inspect-model
```

This prints a health report: mesh/triangle counts, missing normals/UVs, tiny debris fragments, and whether the file is too heavy for mobile.

### Repair guidance (what's worth fixing vs. not)

- **Use as-is:** floors, walls, the bar, anything that reads clearly from the top-down camera. The dark palette + scene fog is very forgiving.
- **Quick repairs (Blender, ~minutes):** `Select All by Trait → Non-Manifold` then `Fill Holes` for small gaps; `Delete Loose` for floating debris; `Recalculate Normals` if lighting looks flat.
- **Missing areas:** don't rebuild them. The camera never goes below eye level, and gaps fade into the black background. If a hole is distracting, add a simple dark plane in Blender.
- **Damaged furniture:** don't fix it in the mesh. The booking UX runs entirely on invisible hitboxes + labels defined in `src/data/sections.ts` — a mangled sofa is still perfectly bookable. If you want clean furniture visuals, delete the bad scan polys and copy the simple sofa/table shapes from `src/components/scene/PlaceholderVenue.tsx` as reference geometry.
- **Performance:** decimate to ~300–500k triangles for smooth mobile. Export the result as `public/venue/processed/venue-clean.glb`.

### If the scan looks wrong (size / rotation / position)

Tune it in one place — `src/data/venue.ts`:

```ts
model: { scale: 1, position: {x:0,y:0,z:0}, rotationY: 0 }
```

The model is auto-centered with its floor at y = 0, so hotspot coordinates stay stable.

---

## 3. Editing sections (tables, booths, prices)

Everything lives in **`src/data/sections.ts`** — one entry per reservable area:

```ts
{
  id: "diamond-1",
  name: "Diamond 1",
  price: 1500,
  capacity: 8,
  category: "diamond",        // diamond | prestige | gold | sold
  available: true,
  labelPosition: { x, y, z }, // where the floating pill hovers
  hitbox: { position, size }, // invisible clickable volume
  description: "...",
  photos: ["/venue/images/diamond-1a.jpg"],
}
```

Because the scan is one big mesh, **nothing inside the GLB needs to be named or separated** — clicks land on these invisible hitboxes.

### The easy way: the hotspot editor

1. Run the site and open **`/admin/hotspots`**
2. Click **+ Add section**, then click the floor where a table is
3. Drag the arrows to fine-tune; edit name/price/capacity/category/size in the panel
4. Hit **Export**, copy the JSON, and paste it as the `sections` array in `src/data/sections.ts`

> The editor keeps edits in your browser only — exporting + pasting into the file is what makes them permanent. There's no auth on `/admin` since it can't change anything server-side; add auth before exposing it publicly if you ever wire it to a database.

### Availability

Demo availability is computed in `src/lib/availability.ts`: "sold" sections are always sold, and open sections pseudo-randomly sell out on some dates (stable per date, so it feels real). Swap `isAvailableOn()` for an API call when you connect a backend.

---

## 4. Customizing the look

- **Venue name:** `VENUE_NAME` in `src/data/sections.ts`
- **Colors / category colors:** `tailwind.config.ts` (and `CATEGORY_META` in `src/types/booking.ts` for the 3D label colors)
- **Fonts:** loaded in `src/app/layout.tsx` (Marcellus display + Jost body from Google Fonts)
- **Camera angle / zoom / rotation limits:** `src/data/venue.ts`
- **Lighting:** `src/components/scene/VenueCanvas.tsx`

## 5. Mobile behavior (already built in)

- Bottom-sheet details panel instead of the side panel
- Larger touch targets (hitboxes grow 30%, labels get bigger padding)
- Simplified labels (category only — no price line)
- Capped pixel ratio, antialiasing off, one fewer light for smooth framerates

---

## 6. Deploying to Vercel

```bash
npm i -g vercel   # if you don't have it
vercel            # from the project root, follow prompts
vercel --prod
```

Or push to GitHub and import the repo at vercel.com — it detects Next.js automatically. No environment variables are required (see `.env.example` for future integrations).

**Large GLB tip:** Vercel serves `/public` fine, but a 100MB+ scan will eat bandwidth. If your file is big, host it on Cloudflare R2 and change the URLs in `src/data/venue.ts` → `modelUrls` to the R2 public URL.

---

## 7. Project structure

```
src/
  app/
    page.tsx                    → main 3D booking page
    book/[sectionId]/page.tsx   → mock booking form + confirmation
    admin/hotspots/page.tsx     → hotspot editor
    layout.tsx / globals.css
  components/
    scene/
      VenueCanvas.tsx           → canvas, lights, controls, fallback chain
      VenueModel.tsx            → GLB loader (auto-centers the scan)
      PlaceholderVenue.tsx      → stand-in venue until you add a GLB
      SectionHotspots.tsx       → invisible hitboxes + highlight rings
      SectionLabel.tsx          → floating category/price pills
      CameraRig.tsx             → camera glide on select/deselect
    ui/
      TopBar.tsx                → venue name, date picker, legend
      SectionPanel.tsx          → details panel / mobile bottom sheet
    admin/
      AdminCanvas.tsx           → editor viewport (click-to-add, drag-to-move)
  data/
    sections.ts                 → ★ all booking sections (edit this)
    venue.ts                    → model paths, scale, camera config
  lib/                          → availability, model resolution, mobile hook
  store/useBookingStore.ts      → date / selection state (zustand)
  types/booking.ts              → shared types + category colors
scripts/
  inspect-model.mjs             → GLB health report (npm run inspect-model)
public/venue/                   → your scan, panoramas, videos, photos
```
