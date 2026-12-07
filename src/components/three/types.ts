import type * as THREE from "three";

/**
 * Live handles to the scene objects the master GSAP timeline animates.
 * Filled by `Scene.tsx` once the 3D objects mount, then handed to
 * `PouchHero.tsx` through `onReady`. GSAP tweens these objects directly
 * (position / rotation / scale / opacity / intensity), so no React state is
 * touched per frame.
 */
export interface HeroSceneRefs {
  /** Outermost group: idle float (useFrame) and the one-time load intro scale. */
  floatGroup: THREE.Group;
  /** Outer group: world yaw (rotation.y) and the close-up offset/scale. */
  yaw: THREE.Group;
  /** Inner group: tilt (rotation.x). π/2 = standing on its edge, 0 = flat. */
  tilt: THREE.Group;
  /** Lid group (position + rotation animate crack-open and full-open). */
  lid: THREE.Group;
  /**
   * Hero pouch "free" pose. The rendered pouch blends each frame between its
   * seat inside the tray (follows the tin) and this pose, by `pouchMix`.
   */
  pouchFree: THREE.Object3D;
  /** 0 = pouch sits in the tray, 1 = pouch follows `pouchFree` entirely. */
  pouchMix: { value: number };
  /** Idle float amplitude multiplier (1 = full float, 0 = still). */
  floatAmp: { value: number };
  /** Mint glow: ring + sprite material opacities and the point light. */
  glow: {
    ring: THREE.Material & { opacity: number };
    sprite: THREE.Material & { opacity: number };
    light: THREE.PointLight;
  };
}

export type GlowRegister = (glow: HeroSceneRefs["glow"]) => void;
