"use client";

/**
 * Procedural canvas textures for the hero tin and pouches.
 * Everything is drawn at runtime so the lid can re-render for another flavor
 * (colour + strength) without any image assets. All textures ≤ 2048px.
 */

import * as THREE from "three";
import { HERO_COLORS, STRENGTH_TOTAL_BARS, TEXTURE, TIN, POUCH } from "@/lib/heroConfig";
import { BRAND_LOGO_PATH, WORDMARK_HEIGHT, WORDMARK_PATH, WORDMARK_WIDTH } from "@/lib/brand/wordmark";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas not available");
  return { canvas: c, ctx };
}

function toTexture(canvas: HTMLCanvasElement, anisotropy = 8) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** The project heading font (Plus Jakarta Sans via next/font), with fallbacks. */
export function headingFont(): string {
  const v =
    typeof document !== "undefined"
      ? getComputedStyle(document.documentElement).getPropertyValue("--font-plus-jakarta").trim()
      : "";
  return v ? `${v}, 'Plus Jakarta Sans', Inter, system-ui, sans-serif` : "'Plus Jakarta Sans', Inter, system-ui, sans-serif";
}

/** Resolves once web fonts are usable in canvas (never rejects). */
export function fontsReady(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return Promise.resolve();
  return document.fonts.ready.then(() => undefined).catch(() => undefined);
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amount)));
  return `#${c.getHexString()}`;
}

// ---------------------------------------------------------------------------
// Brand marks
// ---------------------------------------------------------------------------

let brandLogo: Promise<HTMLImageElement | null> | null = null;
/** Loads /public/brand/eze-logo.svg once, if it exists (null otherwise). */
export function loadBrandLogo(): Promise<HTMLImageElement | null> {
  if (!brandLogo) {
    brandLogo = fetch(BRAND_LOGO_PATH, { method: "HEAD" })
      .then((r) => {
        if (!r.ok || !(r.headers.get("content-type") ?? "").includes("svg")) return null;
        return new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = BRAND_LOGO_PATH;
        });
      })
      .catch(() => null);
  }
  return brandLogo;
}

const wordmarkPath2D = typeof Path2D !== "undefined" ? new Path2D(WORDMARK_PATH) : null;

/**
 * The "eze" wordmark from shared SVG path data (or the brand SVG file when
 * supplied), centred on (cx, cy) at letter height `h`. Returns the drawn width.
 */
export function drawWordmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  h: number,
  color = "#fff",
  logo: HTMLImageElement | null = null,
) {
  if (logo && logo.naturalWidth > 0) {
    const w = (h * logo.naturalWidth) / logo.naturalHeight;
    ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
    return w;
  }
  const scale = h / WORDMARK_HEIGHT;
  const w = WORDMARK_WIDTH * scale;
  ctx.save();
  ctx.translate(cx - w / 2, cy - h / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  if (wordmarkPath2D) ctx.fill(wordmarkPath2D, "nonzero");
  ctx.restore();
  return w;
}

/**
 * Slanted strength bars. First `filled` bars solid, the rest outlined.
 * `h` is bar height; width and spacing derive from it. Centred on cx.
 */
export function drawStrengthBars(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  h: number,
  filled: number,
  total = STRENGTH_TOTAL_BARS,
  color = "#fff",
) {
  const w = h * 0.42;
  const gap = h * 0.3;
  const skew = h * Math.tan((27 * Math.PI) / 180);
  const stroke = Math.max(2, h * 0.09);
  const groupGap = filled > 0 && filled < total ? gap * 0.9 : 0;
  const totalW = total * w + (total - 1) * gap + groupGap + skew;
  let x = cx - totalW / 2;
  const top = cy - h / 2;
  ctx.lineWidth = stroke;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineJoin = "miter";
  for (let i = 0; i < total; i++) {
    if (i === filled) x += groupGap;
    ctx.beginPath();
    ctx.moveTo(x + skew, top);
    ctx.lineTo(x + skew + w, top);
    ctx.lineTo(x + w, top + h);
    ctx.lineTo(x, top + h);
    ctx.closePath();
    if (i < filled) ctx.fill();
    else {
      // inset the outline so the stroke stays inside the bar footprint
      ctx.save();
      ctx.lineWidth = stroke;
      ctx.stroke();
      ctx.restore();
    }
    x += w + gap;
  }
}

/** Simple six-arm snowflake. */
export function drawSnowflake(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color = "#fff") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2, r * 0.12);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();
    for (const k of [0.45, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(0, -r * k);
      ctx.lineTo(-r * 0.22, -r * (k + 0.16));
      ctx.moveTo(0, -r * k);
      ctx.lineTo(r * 0.22, -r * (k + 0.16));
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** Faint low-poly facet field over the current fill. */
function drawLowPoly(ctx: CanvasRenderingContext2D, w: number, h: number, cell: number, seed: number, base: string) {
  const rand = seeded(seed);
  const cols = Math.ceil(w / cell) + 1;
  const rows = Math.ceil(h / cell) + 1;
  const pts: [number, number][][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: [number, number][] = [];
    for (let c = 0; c <= cols; c++) {
      row.push([c * cell + (rand() - 0.5) * cell * 0.8, r * cell + (rand() - 0.5) * cell * 0.8]);
    }
    pts.push(row);
  }
  const light = shade(base, 0.06);
  const dark = shade(base, -0.05);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
      const tris = rand() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      for (const tri of tris) {
        ctx.beginPath();
        ctx.moveTo(tri[0][0], tri[0][1]);
        ctx.lineTo(tri[1][0], tri[1][1]);
        ctx.lineTo(tri[2][0], tri[2][1]);
        ctx.closePath();
        ctx.globalAlpha = 0.18 + rand() * 0.5;
        ctx.fillStyle = rand() > 0.5 ? light : dark;
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Lid artwork
// ---------------------------------------------------------------------------

export interface LidArtOptions {
  tinColor: string;
  flavorName: string;
  filledBars: number;
  totalBars?: number;
  /** Brand SVG file, when present. */
  logo?: HTMLImageElement | null;
}

/** Fonts + optional brand file, for the deferred redraw. */
function assetsReady(): Promise<HTMLImageElement | null> {
  return Promise.all([fontsReady(), loadBrandLogo()]).then(([, logo]) => logo);
}

export function drawLidArt(ctx: CanvasRenderingContext2D, size: number, o: LidArtOptions) {
  const R = size / 2;
  const font = headingFont();
  const total = o.totalBars ?? STRENGTH_TOTAL_BARS;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(R, R, R, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = o.tinColor;
  ctx.fillRect(0, 0, size, size);
  drawLowPoly(ctx, size, size, size / 9, 77, o.tinColor);

  // soft radial highlight toward the upper left
  const g = ctx.createRadialGradient(R * 0.7, R * 0.65, R * 0.1, R, R, R * 1.1);
  g.addColorStop(0, "rgba(255,255,255,0.10)");
  g.addColorStop(0.6, "rgba(255,255,255,0.0)");
  g.addColorStop(1, "rgba(0,0,0,0.10)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // copper ring near the rim
  ctx.beginPath();
  ctx.arc(R, R, R * 0.905, 0, Math.PI * 2);
  ctx.lineWidth = size * 0.0035;
  ctx.strokeStyle = HERO_COLORS.copper;
  ctx.stroke();

  // strength bars above the wordmark
  drawStrengthBars(ctx, R, R * 0.47, size * 0.052, o.filledBars, total, "#fff");

  // wordmark
  drawWordmark(ctx, R, R * 0.98, size * 0.23, "#fff", o.logo ?? null);

  // flavor name
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${Math.round(size * 0.066)}px ${font}`;
  setLetterSpacing(ctx, size * 0.012);
  ctx.fillText(o.flavorName.toUpperCase(), R + size * 0.006, R * 1.34);
  setLetterSpacing(ctx, 0);

  // "NICOTINE POUCHES" curved along the bottom
  const text = "NICOTINE POUCHES";
  ctx.font = `600 ${Math.round(size * 0.04)}px ${font}`;
  const arcR = R * 0.77;
  const spacing = size * 0.006;
  const widths = [...text].map((ch) => ctx.measureText(ch).width + spacing);
  const totalLen = widths.reduce((a, b) => a + b, 0) - spacing;
  const span = totalLen / arcR;
  let a = Math.PI / 2 + span / 2;
  [...text].forEach((ch, i) => {
    const half = widths[i] / 2 / arcR;
    a -= half;
    ctx.save();
    ctx.translate(R + arcR * Math.cos(a), R + arcR * Math.sin(a));
    ctx.rotate(a - Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a -= half;
  });

  ctx.restore();
}

export function createLidTexture(o: LidArtOptions) {
  const size = TEXTURE.lid;
  const { canvas, ctx } = makeCanvas(size, size);
  drawLidArt(ctx, size, o);
  const tex = toTexture(canvas, 16);
  assetsReady().then((logo) => {
    drawLidArt(ctx, size, { ...o, logo });
    tex.needsUpdate = true;
  });
  return tex;
}

// ---------------------------------------------------------------------------
// Side wall: one texture around the full circumference. With the wall's
// thetaStart = -π, u = 0.5 is the front (+z) and u = 0.25 is the left (-x).
// Artwork sits only there, so the top rim is plain teal while the tin stands.
// ---------------------------------------------------------------------------

export const SIDE_THETA_START = -Math.PI;

function drawSideBlock(ctx: CanvasRenderingContext2D, cx: number, vh: number, o: LidArtOptions, font: string) {
  const cy = vh * 0.5;
  const markH = vh * 0.5;
  const markW = drawWordmark(ctx, cx - vh * 1.1, cy, markH, "#fff", o.logo ?? null);

  // divider
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  const divX = cx - vh * 1.1 + markW / 2 + vh * 0.16;
  ctx.fillRect(divX, cy - vh * 0.27, Math.max(2, vh * 0.012), vh * 0.54);

  // flavor name, two lines
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `700 ${Math.round(vh * 0.21)}px ${font}`;
  setLetterSpacing(ctx, vh * 0.02);
  const words = o.flavorName.toUpperCase().split(" ");
  const tx = divX + vh * 0.16;
  if (words.length > 1) {
    ctx.fillText(words[0], tx, cy - vh * 0.12);
    ctx.fillText(words.slice(1).join(" "), tx, cy + vh * 0.12);
  } else {
    ctx.fillText(words[0], tx, cy);
  }
  const nameW = Math.max(...words.map((wd) => ctx.measureText(wd).width));
  setLetterSpacing(ctx, 0);

  drawSnowflake(ctx, tx + nameW + vh * 0.32, cy, vh * 0.2, "#fff");
}

export function drawSideArt(ctx: CanvasRenderingContext2D, w: number, h: number, o: LidArtOptions) {
  const font = headingFont();
  const wallH = TIN.baseWallTop - (-TIN.height / 2);
  const circumference = 2 * Math.PI * TIN.radius;
  // Draw in a virtual space with the wall's real proportions, then stretch.
  const vh = Math.round(w * (wallH / circumference));
  ctx.setTransform(1, 0, 0, h / vh, 0, 0);
  ctx.clearRect(0, 0, w, vh);

  ctx.fillStyle = o.tinColor;
  ctx.fillRect(0, 0, w, vh);
  drawLowPoly(ctx, w, vh, vh / 1.6, 31, o.tinColor);

  drawSideBlock(ctx, w * 0.5, vh, o, font); // front
  drawSideBlock(ctx, w * 0.25, vh, o, font); // left side (visible in the 3/4 view)
  // small strength bars on the right side
  drawStrengthBars(ctx, w * 0.75, vh * 0.5, vh * 0.16, o.filledBars, o.totalBars ?? STRENGTH_TOTAL_BARS, "#fff");

  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function createSideTexture(o: LidArtOptions) {
  const { w, h } = TEXTURE.side;
  const { canvas, ctx } = makeCanvas(w, h);
  drawSideArt(ctx, w, h, o);
  const tex = toTexture(canvas, 16);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  assetsReady().then((logo) => {
    drawSideArt(ctx, w, h, { ...o, logo });
    tex.needsUpdate = true;
  });
  return tex;
}

// ---------------------------------------------------------------------------
// Pouch: fabric colour map + bump map with perforated seals at both ends
// ---------------------------------------------------------------------------

export function createPouchTextures() {
  const size = TEXTURE.pouch;
  const rand = seeded(POUCH.seed + 99);
  const sealFrac = POUCH.sealLength / POUCH.length;

  const color = makeCanvas(size, size);
  const bump = makeCanvas(size, size);

  // base fabric
  color.ctx.fillStyle = HERO_COLORS.pouch;
  color.ctx.fillRect(0, 0, size, size);
  bump.ctx.fillStyle = "#808080";
  bump.ctx.fillRect(0, 0, size, size);

  // Soft, low-frequency nonwoven texture. Drawn small and upscaled with
  // smoothing so it reads as fabric blotches rather than pixel noise; the
  // rounded-box UVs stretch the texture along the pouch, and fine noise
  // would turn into visible streaks there.
  const n = 160;
  const noise = makeCanvas(n, n);
  const nImg = noise.ctx.createImageData(n, n);
  for (let i = 0; i < nImg.data.length; i += 4) {
    const v = 128 + (rand() - 0.5) * 90;
    nImg.data[i] = nImg.data[i + 1] = nImg.data[i + 2] = v;
    nImg.data[i + 3] = 255;
  }
  noise.ctx.putImageData(nImg, 0, 0);

  bump.ctx.imageSmoothingEnabled = true;
  bump.ctx.imageSmoothingQuality = "high";
  bump.ctx.drawImage(noise.canvas, 0, 0, size, size);

  color.ctx.imageSmoothingEnabled = true;
  color.ctx.imageSmoothingQuality = "high";
  color.ctx.globalAlpha = 0.16;
  color.ctx.drawImage(noise.canvas, 0, 0, size, size);
  color.ctx.globalAlpha = 1;

  // perforated seals on both short ends
  const sealW = size * sealFrac;
  const pitch = size * 0.018;
  const dotR = pitch * 0.22;
  for (const x0 of [0, size - sealW]) {
    color.ctx.fillStyle = "rgba(255,255,255,0.35)";
    color.ctx.fillRect(x0, 0, sealW, size);
    for (let y = pitch / 2; y < size; y += pitch) {
      for (let x = x0 + pitch / 2; x < x0 + sealW; x += pitch) {
        const jx = (rand() - 0.5) * 1.5, jy = (rand() - 0.5) * 1.5;
        color.ctx.fillStyle = "rgba(120,125,120,0.55)";
        color.ctx.beginPath();
        color.ctx.arc(x + jx, y + jy, dotR, 0, Math.PI * 2);
        color.ctx.fill();
        bump.ctx.fillStyle = "#1a1a1a";
        bump.ctx.beginPath();
        bump.ctx.arc(x + jx, y + jy, dotR * 1.3, 0, Math.PI * 2);
        bump.ctx.fill();
      }
    }
    // crimp line where the seal meets the pillow
    const edge = x0 === 0 ? sealW : x0;
    color.ctx.fillStyle = "rgba(90,95,90,0.25)";
    color.ctx.fillRect(edge - 2, 0, 4, size);
  }

  const map = toTexture(color.canvas, 8);
  const bumpMap = new THREE.CanvasTexture(bump.canvas);
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

// ---------------------------------------------------------------------------
// Glow sprite (soft mint radial)
// ---------------------------------------------------------------------------

export function createGlowTexture() {
  const size = TEXTURE.glow;
  const { canvas, ctx } = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.25, "rgba(143,247,238,0.7)");
  g.addColorStop(0.6, "rgba(24,184,178,0.18)");
  g.addColorStop(1, "rgba(24,184,178,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
