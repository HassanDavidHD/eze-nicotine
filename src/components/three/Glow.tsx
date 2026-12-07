"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { HERO_COLORS, TIN } from "@/lib/heroConfig";
import { createGlowTexture } from "./textures";
import type { GlowRegister } from "./types";

/**
 * Cool mint light escaping from the seam as the lid cracks open:
 * a point light inside the tin, an additive ring at the seam and a soft
 * additive sprite. All three start at zero and are driven by the timeline.
 */
export function Glow({ register }: { register: GlowRegister }) {
  const lightRef = useRef<THREE.PointLight>(null);
  const glowTex = useMemo(() => createGlowTexture(), []);

  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: HERO_COLORS.glow,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  );
  const spriteMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTex,
        color: HERO_COLORS.glow,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [glowTex],
  );

  useEffect(() => {
    if (lightRef.current) register({ ring: ringMat, sprite: spriteMat, light: lightRef.current });
    return () => {
      ringMat.dispose();
      spriteMat.dispose();
      glowTex.dispose();
    };
  }, [register, ringMat, spriteMat, glowTex]);

  const seamY = (TIN.baseWallTop + TIN.lidWallBottom) / 2;

  return (
    <group position={[0, seamY, 0]}>
      <pointLight ref={lightRef} color={HERO_COLORS.glow} intensity={0} distance={3.2} decay={2} position={[0, 0.08, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ringMat} renderOrder={5}>
        <ringGeometry args={[TIN.tray.innerRadius, TIN.radius + 0.03, 96]} />
      </mesh>
      <sprite material={spriteMat} scale={[2.8, 1.1, 1]} position={[0, 0.02, 0]} renderOrder={6} />
    </group>
  );
}
