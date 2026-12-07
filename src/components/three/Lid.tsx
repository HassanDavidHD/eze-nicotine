"use client";

import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";
import { HERO_COLORS, TIN } from "@/lib/heroConfig";
import { createLidTexture } from "./textures";

export interface LidProps {
  ref: RefObject<THREE.Group | null>;
  tinColor: string;
  flavorName: string;
  filledBars: number;
  shadows: boolean;
}

/**
 * Procedural lid: open-ended teal wall, rounded top edge, a printed top disc
 * and a small hinge tab on the back edge. Its group origin is the tin centre
 * so the timeline can lift/tilt it in tin-local space.
 */
export function Lid({ ref, tinColor, flavorName, filledBars, shadows }: LidProps) {
  const { radius, height, fillet, lidWallBottom, hingeTab } = TIN;
  const top = height / 2;
  const wallTop = top - fillet;
  const wallH = wallTop - lidWallBottom;

  const lidTexture = useMemo(
    () => createLidTexture({ tinColor, flavorName, filledBars }),
    [tinColor, flavorName, filledBars],
  );
  useEffect(() => () => lidTexture.dispose(), [lidTexture]);

  const paint = useMemo(
    () => new THREE.MeshStandardMaterial({ color: tinColor, roughness: 0.48, metalness: 0.14, side: THREE.DoubleSide }),
    [tinColor],
  );
  const inner = useMemo(
    () => new THREE.MeshStandardMaterial({ color: HERO_COLORS.trayPlastic, roughness: 0.4, metalness: 0 }),
    [],
  );
  const print = useMemo(
    () => new THREE.MeshStandardMaterial({ map: lidTexture, roughness: 0.5, metalness: 0.1 }),
    [lidTexture],
  );
  useEffect(() => () => { paint.dispose(); inner.dispose(); print.dispose(); }, [paint, inner, print]);

  return (
    <group ref={ref}>
      {/* wall */}
      <mesh position={[0, lidWallBottom + wallH / 2, 0]} material={paint} castShadow={shadows} receiveShadow={shadows}>
        <cylinderGeometry args={[radius, radius, wallH, 96, 1, true]} />
      </mesh>
      {/* rounded top edge */}
      <mesh position={[0, wallTop, 0]} rotation={[Math.PI / 2, 0, 0]} material={paint} castShadow={shadows}>
        <torusGeometry args={[radius - fillet, fillet, 24, 128]} />
      </mesh>
      {/* printed top */}
      <mesh position={[0, top, 0]} rotation={[-Math.PI / 2, 0, 0]} material={print} castShadow={shadows}>
        <circleGeometry args={[radius - fillet, 128]} />
      </mesh>
      {/* inside of the lid, seen when it is open */}
      <mesh position={[0, top - 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} material={inner}>
        <circleGeometry args={[radius - 0.01, 96]} />
      </mesh>
      {/* hinge tab on the back edge */}
      <mesh position={[0, lidWallBottom + 0.035, -radius + hingeTab.depth * 0.35]} material={paint} castShadow={shadows}>
        <boxGeometry args={[hingeTab.width, hingeTab.height, hingeTab.depth]} />
      </mesh>
    </group>
  );
}
