#!/usr/bin/env node
/**
 * Inspect a Polycam GLB before using it on the site.
 *
 *   npm run inspect-model                          → checks the default locations
 *   node scripts/inspect-model.mjs path/to/file.glb → checks a specific file
 *
 * Parses the GLB container directly (no dependencies) and reports:
 *   - meshes, primitives, triangle/vertex counts
 *   - materials & embedded textures
 *   - warnings: missing normals/UVs, suspiciously tiny fragments
 *     (usually scan debris), very heavy meshes (consider decimating)
 *
 * It cannot "see" holes in the scan — check those visually — but tiny
 * fragment meshes and missing normals are the usual Polycam damage signs.
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const CANDIDATES = [
  "public/venue/processed/venue-clean.glb",
  "public/venue/original/venue-scan.glb",
];

const arg = process.argv[2];
const file = arg
  ? resolve(arg)
  : CANDIDATES.map((c) => resolve(c)).find((p) => existsSync(p));

if (!file || !existsSync(file)) {
  console.log("No GLB found. Place your scan at one of:");
  CANDIDATES.forEach((c) => console.log("  " + c));
  process.exit(1);
}

const buf = readFileSync(file);
if (buf.readUInt32LE(0) !== 0x46546c67) {
  console.error("Not a GLB file (bad magic bytes).");
  process.exit(1);
}

const jsonLength = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLength).toString("utf8"));

const accessors = json.accessors ?? [];
const meshes = json.meshes ?? [];
const materials = json.materials ?? [];
const images = json.images ?? [];

console.log(`\n═══ ${file}`);
console.log(`Size: ${(buf.length / 1024 / 1024).toFixed(1)} MB`);
console.log(`Meshes: ${meshes.length} · Materials: ${materials.length} · Textures: ${images.length}\n`);

let totalTris = 0;
const warnings = [];

meshes.forEach((mesh, mi) => {
  let tris = 0;
  let verts = 0;
  let hasNormals = true;
  let hasUVs = true;
  (mesh.primitives ?? []).forEach((prim) => {
    const idx = prim.indices != null ? accessors[prim.indices] : null;
    const pos = prim.attributes?.POSITION != null ? accessors[prim.attributes.POSITION] : null;
    if (idx) tris += Math.floor(idx.count / 3);
    else if (pos) tris += Math.floor(pos.count / 3);
    if (pos) verts += pos.count;
    if (prim.attributes?.NORMAL == null) hasNormals = false;
    if (prim.attributes?.TEXCOORD_0 == null) hasUVs = false;
  });
  totalTris += tris;
  const name = mesh.name || `mesh_${mi}`;
  console.log(
    `  ${name.padEnd(28)} ${String(tris).padStart(9)} tris  ${String(verts).padStart(9)} verts` +
      `${hasNormals ? "" : "  ⚠ no normals"}${hasUVs ? "" : "  ⚠ no UVs"}`
  );
  if (tris > 0 && tris < 50) warnings.push(`"${name}" is a tiny fragment (${tris} tris) — likely scan debris, safe to delete.`);
  if (!hasNormals) warnings.push(`"${name}" has no normals — lighting will look flat; recompute normals in Blender.`);
});

console.log(`\nTotal triangles: ${totalTris.toLocaleString()}`);
if (totalTris > 1_500_000)
  warnings.push(`Very heavy scan (${totalTris.toLocaleString()} tris). Decimate to ~300–500k in Blender or Polycam's export settings for smooth mobile performance.`);
if (buf.length > 60 * 1024 * 1024)
  warnings.push("File over 60 MB — compress textures / use Draco or meshopt to keep load times sane on mobile.");

if (warnings.length) {
  console.log("\nRepair checklist:");
  warnings.forEach((w) => console.log("  • " + w));
} else {
  console.log("\nNo obvious structural issues. Check visually for holes and place hotspots via /admin/hotspots.");
}
console.log(
  "\nRepair guidance:\n" +
    "  • Small holes / floating debris  → fix in Blender (select non-manifold, fill holes, delete loose)\n" +
    "  • Missing large areas (walls)    → leave them; the dark scene + fog hides gaps, or add simple planes\n" +
    "  • Damaged furniture              → hide those polys and rely on hotspots + labels; the booking UX\n" +
    "                                     never depends on scan geometry being clean.\n" +
    "  • Save the fixed file to public/venue/processed/venue-clean.glb (auto-preferred by the site).\n"
);
