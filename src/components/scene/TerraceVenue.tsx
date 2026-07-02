"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { sections } from "@/data/sections";
import { VenueSection } from "@/types/booking";

/**
 * A clean, hand-built open-air terrace rendered in place of a raw
 * scan: rounded stone deck, hedge perimeter, a full bar, string
 * lights, greenery, and a matching furniture pod for every section
 * in src/data/sections.ts.
 *
 * The whole thing is assembled imperatively into a THREE.Group and
 * handed to R3F via <primitive>, which keeps the hundreds of little
 * meshes cheap and mirrors the reference prototype exactly.
 */

/** Deck top surface height — pods and hotspots sit on this plane. */
export const FLOOR_Y = 0.162;

/* ---- procedural canvas textures ---- */
function makeTex(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Vertical daytime-sky gradient used as the scene background. */
export function makeSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#9cc2e0");
  g.addColorStop(0.5, "#cfe1ec");
  g.addColorStop(1, "#efe8db");
  x.fillStyle = g;
  x.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stoneTexture() {
  return makeTex(512, 512, (x, w, h) => {
    x.fillStyle = "#d9cfbd";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const s = (180 + Math.random() * 50) | 0;
      x.fillStyle = `rgba(${s - 25},${s - 32},${s - 55},${Math.random() * 0.12})`;
      x.beginPath();
      x.arc(Math.random() * w, Math.random() * h, Math.random() * 3 + 0.5, 0, 7);
      x.fill();
    }
    x.strokeStyle = "rgba(120,108,86,0.4)";
    x.lineWidth = 3;
    const n = 4;
    const st = w / n;
    for (let i = 0; i <= n; i++) {
      x.beginPath();
      x.moveTo(i * st, 0);
      x.lineTo(i * st, h);
      x.stroke();
      x.beginPath();
      x.moveTo(0, i * st);
      x.lineTo(w, i * st);
      x.stroke();
    }
  });
}

function woodTexture() {
  return makeTex(512, 256, (x, w, h) => {
    x.fillStyle = "#5f4127";
    x.fillRect(0, 0, w, h);
    const planks = 6;
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const b = 80 + Math.random() * 35;
      x.fillStyle = `rgb(${(b + 34) | 0},${b | 0},${(b - 38) | 0})`;
      x.fillRect(0, p * ph, w, ph - 2);
      for (let i = 0; i < 50; i++) {
        x.strokeStyle = `rgba(50,32,16,${Math.random() * 0.14})`;
        x.lineWidth = Math.random() * 1.4;
        const y = p * ph + Math.random() * ph;
        x.beginPath();
        x.moveTo(0, y);
        x.bezierCurveTo(w * 0.3, y + Math.random() * 4 - 2, w * 0.6, y + Math.random() * 4 - 2, w, y);
        x.stroke();
      }
    }
  });
}

function leafTexture() {
  return makeTex(256, 256, (x, w, h) => {
    x.fillStyle = "#2c5330";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const g = (60 + Math.random() * 95) | 0;
      x.fillStyle = `rgb(${(g * 0.42) | 0},${g | 0},${(g * 0.4) | 0})`;
      x.save();
      x.translate(Math.random() * w, Math.random() * h);
      x.rotate(Math.random() * 6);
      x.beginPath();
      x.ellipse(0, 0, Math.random() * 3 + 1, Math.random() * 1.6 + 0.8, 0, 0, 7);
      x.fill();
      x.restore();
    }
  });
}

function grassTexture() {
  return makeTex(256, 256, (x, w, h) => {
    x.fillStyle = "#7c8a5a";
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const g = (90 + Math.random() * 70) | 0;
      x.strokeStyle = `rgba(${(g * 0.55) | 0},${g | 0},${(g * 0.45) | 0},0.5)`;
      x.lineWidth = 1;
      const px = Math.random() * w;
      const py = Math.random() * h;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.random() * 2 - 1, py - Math.random() * 4);
      x.stroke();
    }
  });
}

type Mats = Record<string, THREE.MeshStandardMaterial>;

/* ---- small helpers ---- */
function mesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = true,
  rec = false
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = rec;
  return m;
}

function roundRect(sh: THREE.Shape, x: number, y: number, w: number, h: number, r: number) {
  sh.moveTo(x + r, y);
  sh.lineTo(x + w - r, y);
  sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + h - r);
  sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h);
  sh.quadraticCurveTo(x, y + h, x, y + h - r);
  sh.lineTo(x, y + r);
  sh.quadraticCurveTo(x, y, x + r, y);
}

/* ---- furniture ---- */
/** Cream tub chair with a curved open back (opening faces +Z). */
function buildTubChair(MAT: Mats, seatMat?: THREE.MeshStandardMaterial) {
  const g = new THREE.Group();
  const um = seatMat ?? MAT.uphol;
  g.add(mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.14, 20), um, 0, 0.44, 0));
  g.add(
    mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.44, 22, 1, true, Math.PI * 0.8, Math.PI * 1.4),
      um,
      0,
      0.62,
      0
    )
  );
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.34, 12), MAT.metal, 0, 0.19, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 16), MAT.metal, 0, 0.02, 0));
  return g;
}

/** Low round table with a glowing candle on top. */
function buildCandleTable(MAT: Mats, r: number) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, 0.05, 24), MAT.dark, 0, 0.42, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 12), MAT.metal, 0, 0.21, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), MAT.candle, 0, 0.52, 0, false));
  return g;
}

/** Thin glowing gold trim border around a zone (the map's rounded gold outline). */
function goldTrim(MAT: Mats, g: THREE.Group, w: number, d: number) {
  const barLR = new THREE.BoxGeometry(0.09, 0.07, d);
  g.add(mesh(barLR, MAT.gold, -w / 2 + 0.045, 0.05, 0));
  g.add(mesh(barLR, MAT.gold, w / 2 - 0.045, 0.05, 0));
  const barFB = new THREE.BoxGeometry(w, 0.07, 0.09);
  g.add(mesh(barFB, MAT.gold, 0, 0.05, -d / 2 + 0.045));
  g.add(mesh(barFB, MAT.gold, 0, 0.05, d / 2 - 0.045));
}

/** Potted corner plant (dark cube pot + shrub). */
function cornerPlant(MAT: Mats, g: THREE.Group, x: number, z: number) {
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), MAT.dark, x, 0.25, z));
  g.add(mesh(new THREE.IcosahedronGeometry(0.42, 1), MAT.hedge, x, 0.72, z, true, false));
}

/**
 * DJ Booth tier — L-shaped sectional wrapping the back and OUTER side
 * (mirrored left/right of the booth), one cream barrel chair, round candle
 * table, corner greenery, gold trim — exactly like DB1/DB2 on the map.
 */
function podDJBooth(MAT: Mats, mirror: boolean) {
  const g = new THREE.Group();
  const s = mirror ? -1 : 1; // s=1: outer side is −X (DB1); s=−1: +X (DB2)
  const bw = 3.4;
  const bd = 3.2;
  g.add(mesh(new THREE.BoxGeometry(bw, 0.03, bd), MAT.rug, 0, 0.015, 0, false, true));
  goldTrim(MAT, g, bw, bd);
  const sY = 0.26;
  // back run (−Z, toward the railing)
  g.add(mesh(new THREE.BoxGeometry(2.7, 0.44, 0.62), MAT.sofa, -0.15 * s, sY, -1.1));
  g.add(mesh(new THREE.BoxGeometry(2.7, 0.55, 0.16), MAT.sofa, -0.15 * s, 0.6, -1.38));
  // outer run
  g.add(mesh(new THREE.BoxGeometry(0.62, 0.44, 2.0), MAT.sofa, -1.2 * s, sY, 0.2));
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.55, 2.0), MAT.sofa, -1.48 * s, 0.6, 0.2));
  const t = buildCandleTable(MAT, 0.5);
  t.position.set(0.15 * s, 0, 0.05);
  g.add(t);
  // one cream barrel chair on the inner/front corner, facing the sofa
  const c1 = buildTubChair(MAT);
  c1.position.set(0.95 * s, 0, 0.95);
  c1.rotation.y = Math.atan2(-0.8 * s, -1.05) + Math.PI; // opening toward table
  g.add(c1);
  cornerPlant(MAT, g, 1.25 * s, -1.15);
  return g;
}

/**
 * Canopy tier — 1 couch + 2 chairs + candle table + corner plant in a gold
 * frame. Two orientations, matching the map's mirrored columns:
 * "left"  — sofa runs vertically along the outer (−X) edge, chairs on +X.
 * "right" — sofa runs horizontally along the back (−Z) edge, chairs on +Z.
 */
function podCanopy(MAT: Mats, side: "left" | "right") {
  const g = new THREE.Group();
  const bw = 3.0;
  const bd = 2.6;
  g.add(mesh(new THREE.BoxGeometry(bw, 0.04, bd), MAT.rug, 0, 0.02, 0, false, true));
  goldTrim(MAT, g, bw, bd);
  const sY = 0.26;
  const t = buildCandleTable(MAT, 0.4);
  g.add(t);
  if (side === "left") {
    // sofa along −X edge
    g.add(mesh(new THREE.BoxGeometry(0.58, 0.42, 2.1), MAT.sofa, -1.0, sY, 0));
    g.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 2.1), MAT.sofa, -1.24, 0.56, 0));
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.46, 0.16), MAT.sofa, -1.0, 0.3, -1.13));
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.46, 0.16), MAT.sofa, -1.0, 0.3, 1.13));
    t.position.set(-0.05, 0, 0);
    const c1 = buildTubChair(MAT);
    c1.position.set(0.85, 0, -0.55);
    c1.rotation.y = Math.PI / 2; // opening toward −X (sofa)
    g.add(c1);
    const c2 = buildTubChair(MAT);
    c2.position.set(0.85, 0, 0.55);
    c2.rotation.y = Math.PI / 2;
    g.add(c2);
    cornerPlant(MAT, g, 1.02, -0.95);
  } else {
    // sofa along −Z edge
    g.add(mesh(new THREE.BoxGeometry(2.3, 0.42, 0.58), MAT.sofa, 0, sY, -0.82));
    g.add(mesh(new THREE.BoxGeometry(2.3, 0.5, 0.16), MAT.sofa, 0, 0.56, -1.06));
    g.add(mesh(new THREE.BoxGeometry(0.16, 0.46, 0.6), MAT.sofa, -1.07, 0.3, -0.82));
    g.add(mesh(new THREE.BoxGeometry(0.16, 0.46, 0.6), MAT.sofa, 1.07, 0.3, -0.82));
    t.position.set(0, 0, -0.05);
    const c1 = buildTubChair(MAT);
    c1.position.set(-0.55, 0, 0.72);
    c1.rotation.y = Math.PI; // opening toward −Z (sofa)
    g.add(c1);
    const c2 = buildTubChair(MAT);
    c2.position.set(0.55, 0, 0.72);
    c2.rotation.y = Math.PI;
    g.add(c2);
    cornerPlant(MAT, g, -1.02, -0.95);
  }
  return g;
}

/** High-top tier — a tall candle-lit cocktail pedestal. */
function podHighTop(MAT: Mats) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.05, 20), MAT.dark, 0, 0.025, 0, true, true));
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.02, 16), MAT.dark, 0, 0.53, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 28), MAT.dark, 0, 1.06, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), MAT.candle, 0, 1.16, 0, false));
  return g;
}

/** Backside tier — square dark-stone candle table with two tan/camel bucket
 *  chairs on the NEAR side (front), facing the table and the banquette behind. */
function podBackside(MAT: Mats) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.6, 0.48, 0.6), MAT.dark, 0, 0.24, 0));
  g.add(mesh(new THREE.BoxGeometry(0.66, 0.06, 0.66), MAT.stone, 0, 0.5, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 10), MAT.candle, 0, 0.6, 0, false));
  const c1 = buildTubChair(MAT, MAT.camel);
  c1.scale.setScalar(0.92);
  c1.position.set(-0.42, 0, 0.7);
  c1.rotation.y = Math.PI; // opening toward −Z → guest faces the table
  g.add(c1);
  const c2 = buildTubChair(MAT, MAT.camel);
  c2.scale.setScalar(0.92);
  c2.position.set(0.42, 0, 0.7);
  c2.rotation.y = Math.PI;
  g.add(c2);
  return g;
}

function makePod(MAT: Mats, sec: VenueSection) {
  const { x, z } = sec.hitbox.position;
  let pod: THREE.Group;
  switch (sec.category) {
    case "djbooth":
      pod = podDJBooth(MAT, x > 0); // DB2 mirrors DB1
      break;
    case "canopymid":
    case "canopyend":
      pod = podCanopy(MAT, x < 0 ? "left" : "right"); // per-column orientation
      break;
    case "hightop":
      pod = podHighTop(MAT);
      break;
    default:
      pod = podBackside(MAT);
      break;
  }
  pod.position.set(x, FLOOR_Y, z);
  pod.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return pod;
}

/* ---- environment pieces ---- */
function buildDeck(MAT: Mats) {
  const g = new THREE.Group();
  const ground = mesh(new THREE.PlaneGeometry(120, 120), MAT.grass, 0, -0.02, 0, false, true);
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);
  // thin slab for edge thickness (kept smaller so the rounded top overhangs it)
  g.add(mesh(new THREE.BoxGeometry(25.5, 0.16, 17.5), MAT.deckSide, 0, 0.08, 0, true, true));
  // rounded stone top
  const shape = new THREE.Shape();
  roundRect(shape, -13.5, -9.5, 27, 19, 2.2);
  const top = new THREE.ShapeGeometry(shape);
  top.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(top, MAT.stone);
  floor.position.y = FLOOR_Y;
  floor.receiveShadow = true;
  g.add(floor);
  return g;
}

function buildPerimeter(MAT: Mats) {
  const g = new THREE.Group();
  g.position.y = FLOOR_Y;
  const HH = 1.15;
  const HW = 1.0;
  const X = 13.0;
  const Z = 9.0;
  const hedge = (w: number, d: number, x: number, z: number) =>
    g.add(mesh(new THREE.BoxGeometry(w, HH, d), MAT.hedge, x, HH / 2, z, true, true));
  hedge(HW, 2 * Z, -X, 0); // left
  hedge(HW, 2 * Z, X, 0); // right
  hedge(8, HW, -9, -Z); // back-left, behind DB1
  hedge(8, HW, 9, -Z); // back-right, behind DB2 (centre open for the booth)
  hedge(11.2, HW, -7.6, Z);
  hedge(11.2, HW, 7.6, Z); // front, split for the canopy entrance
  return g;
}

function buildDJBooth(MAT: Mats) {
  const g = new THREE.Group();
  g.position.set(0, FLOOR_Y, -8.4);
  g.add(mesh(new THREE.BoxGeometry(4.2, 1.05, 1.1), MAT.dark, 0, 0.525, 0, true, true));
  g.add(mesh(new THREE.BoxGeometry(4.5, 0.12, 1.3), MAT.dark, 0, 1.08, 0));
  g.add(mesh(new THREE.BoxGeometry(4.3, 0.05, 1.15), MAT.gold, 0, 1.0, 0));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.7), MAT.metal, -1.1, 1.2, 0));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.7), MAT.metal, 1.1, 1.2, 0));
  g.add(mesh(new THREE.BoxGeometry(0.7, 0.14, 0.7), MAT.dark, 0, 1.21, 0));
  g.add(mesh(new THREE.BoxGeometry(4.0, 0.09, 0.04), MAT.candle, 0, 0.55, 0.56, false));
  return g;
}

function buildGlassRailing(MAT: Mats) {
  const g = new THREE.Group();
  g.position.set(0, FLOOR_Y, -9.0);
  const panels = 5;
  const total = 10;
  const pw = total / panels;
  for (let i = 0; i < panels; i++) {
    const x = -total / 2 + pw / 2 + i * pw;
    g.add(mesh(new THREE.BoxGeometry(pw - 0.08, 1.0, 0.04), MAT.glass, x, 0.55, 0, false));
    g.add(mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), MAT.metal, x - pw / 2, 0.55, 0));
  }
  g.add(mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), MAT.metal, total / 2, 0.55, 0));
  g.add(mesh(new THREE.BoxGeometry(total, 0.05, 0.06), MAT.metal, 0, 1.06, 0));
  return g;
}

function buildPlanterDivider(MAT: Mats) {
  const g = new THREE.Group();
  g.position.y = FLOOR_Y;
  const make = (cx: number) => {
    const w = 4.6;
    g.add(mesh(new THREE.BoxGeometry(w, 0.55, 0.7), MAT.dark, cx, 0.275, -5.5, true, true));
    g.add(mesh(new THREE.BoxGeometry(w - 0.1, 0.05, 0.62), MAT.gold, cx, 0.56, -5.5));
    for (let i = 0; i < 6; i++) {
      const gx = cx - w / 2 + 0.5 + (i * (w - 1)) / 5;
      g.add(mesh(new THREE.IcosahedronGeometry(0.42, 1), MAT.hedge, gx, 0.85, -5.5, true, false));
    }
  };
  make(-4.0);
  make(4.0);
  return g;
}

function buildTerraceSofa(MAT: Mats) {
  const g = new THREE.Group();
  // Banquette sits BEHIND the BT tables (guests face forward toward them).
  g.position.set(0, FLOOR_Y, 6.95);
  const len = 13;
  g.add(mesh(new THREE.BoxGeometry(len, 0.42, 0.72), MAT.sofa, 0, 0.24, 0, true, true));
  g.add(mesh(new THREE.BoxGeometry(len, 0.55, 0.18), MAT.sofa, 0, 0.55, -0.29));
  for (let i = 1; i < 7; i++) {
    const sx = -len / 2 + (i * len) / 7;
    g.add(mesh(new THREE.BoxGeometry(0.03, 0.44, 0.72), MAT.dark, sx, 0.25, 0, false));
  }
  // green plants capping both ends of the banquette (per the map)
  for (const ex of [-len / 2 - 0.55, len / 2 + 0.55]) {
    g.add(mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), MAT.dark, ex, 0.25, 0));
    g.add(mesh(new THREE.IcosahedronGeometry(0.46, 1), MAT.hedge, ex, 0.78, 0, true, false));
  }
  return g;
}

function buildTopiary(MAT: Mats) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.66, 16), MAT.deckSide, 0, 0.33, 0, true, true));
  g.add(mesh(new THREE.IcosahedronGeometry(0.72, 1), MAT.hedge, 0, 1.35, 0, true, false));
  return g;
}

function buildTree(MAT: Mats) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.3, 10), MAT.bark, 0, 1.15, 0, true, true));
  for (let i = 0; i < 3; i++)
    g.add(
      mesh(
        new THREE.IcosahedronGeometry(0.95 - i * 0.12, 1),
        MAT.hedge,
        Math.random() * 0.4 - 0.2,
        2.1 + i * 0.5,
        Math.random() * 0.4 - 0.2,
        true,
        false
      )
    );
  return g;
}

function buildStringLights(MAT: Mats) {
  const g = new THREE.Group();
  g.position.y = FLOOR_Y;
  const y = 3.4;
  const X = 11;
  const bulbs = 12;
  for (let z = -8; z <= 8; z += 4) {
    for (let i = 0; i <= bulbs; i++) {
      const t = i / bulbs;
      g.add(
        mesh(new THREE.SphereGeometry(0.06, 8, 8), MAT.bulb, -X + t * 2 * X, y - Math.sin(t * Math.PI) * 0.5, z, false, false)
      );
    }
  }
  return g;
}

function placeAt(builder: (MAT: Mats) => THREE.Group, MAT: Mats, x: number, z: number, s?: number) {
  const o = builder(MAT);
  o.position.set(x, FLOOR_Y, z);
  if (s) o.scale.setScalar(s);
  return o;
}

function buildTerrace(secs: VenueSection[]) {
  const MAT: Mats = {};
  const stone = stoneTexture();
  stone.repeat.set(0.5, 0.5);
  const wood = woodTexture();
  wood.repeat.set(3, 1);
  const grass = grassTexture();
  grass.repeat.set(40, 40);

  MAT.stone = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.95 });
  MAT.deckSide = new THREE.MeshStandardMaterial({ color: 0x9a8f79, roughness: 1 });
  MAT.wood = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55, metalness: 0.05 });
  MAT.hedge = new THREE.MeshStandardMaterial({ map: leafTexture(), roughness: 1 });
  MAT.grass = new THREE.MeshStandardMaterial({ map: grass, roughness: 1 });
  MAT.uphol = new THREE.MeshStandardMaterial({ color: 0xd8cdb4, roughness: 0.9 });
  MAT.upholDk = new THREE.MeshStandardMaterial({ color: 0x8a7f6c, roughness: 0.9 });
  MAT.camel = new THREE.MeshStandardMaterial({ color: 0xb3854f, roughness: 0.9 });
  MAT.metal = new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.4, metalness: 0.7 });
  MAT.bark = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 });
  MAT.rug = new THREE.MeshStandardMaterial({ color: 0x6b5f50, roughness: 1 });
  MAT.sofa = new THREE.MeshStandardMaterial({ color: 0x1b1b20, roughness: 0.5, metalness: 0.15 });
  MAT.gold = new THREE.MeshStandardMaterial({ color: 0xc9a15a, roughness: 0.35, metalness: 0.7 });
  MAT.glass = new THREE.MeshStandardMaterial({
    color: 0xbcd6e0,
    roughness: 0.08,
    metalness: 0,
    transparent: true,
    opacity: 0.24,
  });
  MAT.dark = new THREE.MeshStandardMaterial({ color: 0x26262c, roughness: 0.6, metalness: 0.2 });
  MAT.candle = new THREE.MeshStandardMaterial({
    color: 0xffd9a0,
    emissive: 0xffb257,
    emissiveIntensity: 2.0,
    roughness: 0.4,
  });
  MAT.bulb = new THREE.MeshStandardMaterial({
    color: 0xffdca8,
    emissive: 0xffb95e,
    emissiveIntensity: 1.5,
    roughness: 0.5,
  });

  const venue = new THREE.Group();
  venue.add(buildDeck(MAT));
  venue.add(buildPerimeter(MAT));
  venue.add(buildGlassRailing(MAT));
  venue.add(buildDJBooth(MAT));
  venue.add(buildPlanterDivider(MAT));
  venue.add(buildTerraceSofa(MAT));
  venue.add(buildStringLights(MAT));

  const green = new THREE.Group();
  green.add(placeAt(buildTree, MAT, -3.4, -8.8, 1.0));
  green.add(placeAt(buildTree, MAT, 3.4, -8.8, 1.1));
  green.add(placeAt(buildTopiary, MAT, -12.7, 8.4, 1.05));
  green.add(placeAt(buildTopiary, MAT, 12.7, 8.4, 1.05));
  green.add(placeAt(buildTopiary, MAT, -12.8, 1.0, 1.0));
  green.add(placeAt(buildTopiary, MAT, 12.8, 1.0, 1.0));
  venue.add(green);

  secs.forEach((sec) => venue.add(makePod(MAT, sec)));

  return venue;
}

export function TerraceVenue() {
  const venue = useMemo(() => buildTerrace(sections), []);
  return <primitive object={venue} />;
}
