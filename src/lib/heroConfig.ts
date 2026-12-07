/**
 * Single source of truth for the scroll-driven 3D hero.
 * Every timing, colour, camera pose and object pose used by
 * `components/hero/PouchHero.tsx` and `components/three/*` lives here.
 *
 * Units: the tin has a radius of 1 world unit (diameter 2). Scene positions
 * are in those units. Timeline positions are in "scroll units": the master
 * timeline is 100 units long and scrubbed across the pinned scroll length.
 */

// ---------------------------------------------------------------------------
// Scroll / timeline
// ---------------------------------------------------------------------------

/** Pinned scroll length in viewport heights. */
export const SCROLL_LENGTH_VH = { desktop: 500, mobile: 320 } as const;

/** Master timeline length. Phases below are positioned on this scale. */
export const TIMELINE_LENGTH = 100;

/** Phase start/end on the 0–100 timeline. Tweak here to retime the hero. */
export const PHASES = {
  reveal: { start: 0, end: 12 },
  spin: { start: 12, end: 32 },
  crackOpen: { start: 38, end: 50 },
  fullOpen: { start: 50, end: 66 },
  pouchOut: { start: 66, end: 82 },
  closeUp: { start: 82, end: 100 },
} as const;

export type PhaseName = keyof typeof PHASES;

export const EASE = {
  inOut: "power2.inOut",
  out: "power2.out",
  in: "power2.in",
  soft: "power3.inOut",
  linear: "none",
} as const;

// ---------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------

export const HERO_COLORS = {
  /** Page/section gradient behind the canvas (matches the renders). */
  bgFrom: "#0B5555",
  bgTo: "#0E6B6B",
  /** Default tin paint. Overridden per flavor by `theme_hex` from Supabase. */
  tin: "#159A9A",
  /** Slightly darker teal used for the low-poly facets on the artwork. */
  tinDeep: "#0F7F7F",
  tinLight: "#1FB0AE",
  white: "#FFFFFF",
  trayPlastic: "#F3F6F6",
  pouch: "#EEEAE1",
  pouchShade: "#DDD7CA",
  copper: "#C9793F",
  glow: "#6FF0E6",
  mint: "#18B8B2",
  ink: "#062827",
} as const;

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/** Procedural tin dimensions. Radius 1, total height ≈ radius * 2 / 3. */
export const TIN = {
  radius: 1,
  height: 0.66,
  /** Fillet radius on the outer edges. */
  fillet: 0.06,
  /** Teal base wall: bottom of tin up to just under the seam. */
  baseWallTop: -0.02,
  /** Teal lid wall: just above the seam up to the top fillet. */
  lidWallBottom: 0.02,
  tray: {
    outerRadius: 0.95,
    innerRadius: 0.86,
    bottom: -0.3,
    floor: -0.28,
    lipY: 0.12,
    lipTube: 0.028,
  },
  hingeTab: { width: 0.22, height: 0.05, depth: 0.08 },
} as const;

export const POUCH = {
  length: 0.78,
  width: 0.3,
  thickness: 0.15,
  /** Length of the flattened, perforated seal at each end. */
  sealLength: 0.09,
  count: 20,
  /** Seed for the deterministic pile layout (same on every load). */
  seed: 1207,
} as const;

/** Texture sizes. Keep ≤ 2048 on the long side. */
export const TEXTURE = {
  lid: 2048,
  side: { w: 2048, h: 256 },
  pouch: 1024,
  glow: 256,
} as const;

/**
 * Total slash bars in the strength indicator. EZE's brand system uses 7
 * (`/// ////` = 3-Bar, `///// //` = 5-Bar). The reference renders show 8;
 * change this one number to switch.
 */
export const STRENGTH_TOTAL_BARS = 7;

// ---------------------------------------------------------------------------
// Camera & lighting
// ---------------------------------------------------------------------------

export const CAMERA = {
  fov: 32,
  desktop: { position: [0, 1.9, 6.2] as const, target: [0, 0.15, 0] as const },
  mobile: { position: [0, 1.9, 8.4] as const, target: [0, 0.35, 0] as const },
} as const;

export const LIGHTING = {
  ambient: 0.45,
  key: { position: [-3.5, 5, 4] as const, intensity: 2.4 },
  rim: { position: [2.5, 3, -4.5] as const, intensity: 1.4, color: "#9CF2EC" },
  fill: { position: [3, 1, 3] as const, intensity: 0.5 },
  contactShadow: { y: -1.06, opacity: 0.55, blur: 2.2, scale: 9, far: 2.6 },
  /** Postprocessing bloom (desktop only). Off by default: the glow already
   *  uses additive sprites, so bloom is a pure luxury. */
  bloom: { enabled: false, threshold: 0.9, intensity: 0.6 },
} as const;

// ---------------------------------------------------------------------------
// Object poses per phase
// ---------------------------------------------------------------------------

export const POSE = {
  /** Idle float applied on top of the scroll pose (amplitude in units). */
  float: { amplitude: 0.06, speed: 1.1 },

  /** Load intro (time-based, not scrubbed): fade + scale in. Seconds. */
  intro: { duration: 1.4, fromScale: 0.84 },

  /**
   * REVEAL: standing on its edge, lid facing the camera. On desktop the tin's
   * centre sits at `xFraction` of the viewport width (two-column layout) and
   * is scaled up by `scale`; both return to 1 / centre as it lays flat.
   */
  reveal: { yaw: 0, tilt: Math.PI / 2, y: 0, xFraction: 0.69, scale: { desktop: 1.14, mobile: 0.85 }, mobileY: -1.15 },

  /** SPIN: 3/4 angle so the side wall reads. */
  spin: { yaw: 0.62, tilt: Math.PI / 2, y: 0 },

  /** Lay flat before opening. Tilt slightly toward the camera. */
  flat: { yaw: 0.32, tilt: 0.42, y: -0.42, x: 0 },

  crackOpen: { lidY: 0.07, lidTiltX: -0.09, glow: 0.4, glowLight: 2.4 },

  fullOpen: {
    lid: { x: 1.15, y: 0.95, z: 0.2, rotX: 0.62, rotY: -0.15, rotZ: 0.3 },
    glow: 0.25,
    glowLight: 0.6,
  },

  pouchOut: { y: 1.25, rotZ: 0.38, rotX: 0.15, spin: Math.PI * 1.5 },

  closeUp: {
    desktop: {
      pouch: { x: -0.95, y: 0.85, z: 2.9, rotX: 0.55, rotY: Math.PI * 2, rotZ: 0.02, scale: 1.0 },
      tin: { x: 0.5, y: -0.95, scale: 0.78 },
    },
    mobile: {
      pouch: { x: 0, y: 1.55, z: 2.6, rotX: 0.55, rotY: Math.PI * 2, rotZ: 0.02, scale: 0.9 },
      tin: { x: 0, y: -1.3, scale: 0.72 },
    },
    glow: 0,
    glowLight: 0,
  },

  /** prefers-reduced-motion: one static, nicely lit open-tin render. */
  reducedMotion: {
    tin: { x: -0.55, yaw: 0.32, tilt: 0.42, y: -0.6, scale: 0.92 },
    lid: { x: 1.15, y: 0.95, z: 0.2, rotX: 0.62, rotY: -0.15, rotZ: 0.3 },
    pouch: { x: -0.4, y: 1.15, rotZ: 0.38, rotX: 0.15, rotY: 0.6 },
  },
} as const;

/** Optional GLB that replaces the procedural tin when present. */
export const MODEL = {
  glbPath: "/models/eze-tin.glb",
  /** Expected node names inside the GLB. */
  nodes: { base: "Base", tray: "Tray", lid: "Lid" },
} as const;

/** Mobile breakpoint used for scroll length, lighting and poses. */
export const MOBILE_QUERY = "(max-width: 767px)";
