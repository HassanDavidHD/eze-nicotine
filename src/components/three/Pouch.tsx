"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { POUCH, TIN } from "@/lib/heroConfig";
import { createPouchTextures } from "./textures";

// ---------------------------------------------------------------------------
// Geometry: a rounded pillow with both short ends crimped flat (the seals)
// ---------------------------------------------------------------------------

export function createPouchGeometry() {
  const { length, width, thickness, sealLength } = POUCH;
  const geo = new RoundedBoxGeometry(length, thickness, width, 8, thickness * 0.49);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const sealStart = length / 2 - sealLength;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const ax = Math.abs(x);
    if (ax > sealStart) {
      const t = Math.min(1, (ax - sealStart) / sealLength);
      const s = t * t * (3 - 2 * t); // smoothstep
      const flatten = 1 - 0.86 * s;
      pos.setY(i, pos.getY(i) * flatten);
      // widen the seal slightly, like a heat-pressed edge
      pos.setZ(i, pos.getZ(i) * (1 + 0.08 * s));
    }
  }
  pos.needsUpdate = true;
  smoothNormals(geo);
  return geo;
}

/**
 * RoundedBoxGeometry is non-indexed, so `computeVertexNormals()` would give
 * flat facets. Compute smooth normals on a position-merged copy and copy them
 * back by vertex position, keeping the original UVs intact.
 */
function smoothNormals(geo: THREE.BufferGeometry) {
  const copy = geo.clone();
  copy.deleteAttribute("normal");
  copy.deleteAttribute("uv");
  const merged = mergeVertices(copy, 1e-5);
  merged.computeVertexNormals();
  const mPos = merged.attributes.position as THREE.BufferAttribute;
  const mNor = merged.attributes.normal as THREE.BufferAttribute;
  const key = (x: number, y: number, z: number) => `${x.toFixed(5)},${y.toFixed(5)},${z.toFixed(5)}`;
  const lookup = new Map<string, number>();
  for (let i = 0; i < mPos.count; i++) lookup.set(key(mPos.getX(i), mPos.getY(i), mPos.getZ(i)), i);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const j = lookup.get(key(pos.getX(i), pos.getY(i), pos.getZ(i)));
    if (j === undefined) continue;
    nor[i * 3] = mNor.getX(j);
    nor[i * 3 + 1] = mNor.getY(j);
    nor[i * 3 + 2] = mNor.getZ(j);
  }
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  copy.dispose();
  merged.dispose();
}

/** Shared geometry + material for all pouches (instanced pile + hero). */
export function usePouchAssets() {
  const assets = useMemo(() => {
    const geometry = createPouchGeometry();
    const { map, bumpMap } = createPouchTextures();
    const material = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.05,
      roughness: 0.94,
      metalness: 0,
      color: "#ffffff",
      envMapIntensity: 0.6,
    });
    return { geometry, material, map, bumpMap };
  }, []);

  useEffect(
    () => () => {
      assets.geometry.dispose();
      assets.material.dispose();
      assets.map.dispose();
      assets.bumpMap.dispose();
    },
    [assets],
  );

  return assets;
}

// ---------------------------------------------------------------------------
// Deterministic pile layout inside the tray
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

export interface PouchPlacement {
  position: [number, number, number];
  rotation: [number, number, number];
}

export function buildPileLayout(count: number): PouchPlacement[] {
  const rand = seeded(POUCH.seed);
  const r = TIN.tray.innerRadius - 0.04;
  const floorY = TIN.tray.floor + POUCH.thickness / 2;
  const layer = POUCH.thickness * 0.85;
  const out: PouchPlacement[] = [];

  const inside = (x: number, z: number, yaw: number) => {
    // keep both pouch ends inside the tray circle
    const hx = (POUCH.length / 2) * Math.cos(yaw);
    const hz = (POUCH.length / 2) * Math.sin(yaw);
    return Math.hypot(x + hx, z + hz) < r && Math.hypot(x - hx, z - hz) < r;
  };

  // Layer 1: parallel along x
  for (const z of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const yaw = (rand() - 0.5) * 0.12;
    let x = (rand() - 0.5) * 0.16;
    while (!inside(x, z, yaw)) x *= 0.6;
    out.push({ position: [x, floorY, z], rotation: [0, yaw, (rand() - 0.5) * 0.05] });
  }
  // Layer 2: crosswise along z
  for (const x of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const yaw = Math.PI / 2 + (rand() - 0.5) * 0.14;
    let z = (rand() - 0.5) * 0.16;
    while (!inside(x, z, yaw)) z *= 0.6;
    out.push({ position: [x, floorY + layer, z], rotation: [(rand() - 0.5) * 0.05, yaw, 0] });
  }
  // Layer 3: loosely tossed
  let guard = 0;
  while (out.length < count - 3 && guard++ < 500) {
    const yaw = (rand() - 0.5) * 1.3;
    const x = (rand() - 0.5) * 0.9;
    const z = (rand() - 0.5) * 0.9;
    if (!inside(x, z, yaw)) continue;
    out.push({
      position: [x, floorY + layer * 2 + rand() * 0.02, z],
      rotation: [(rand() - 0.5) * 0.18, yaw, (rand() - 0.5) * 0.2],
    });
  }
  // Top: a couple leaning on the pile
  while (out.length < count && guard++ < 800) {
    const yaw = (rand() - 0.5) * 1.6;
    const x = (rand() - 0.5) * 0.5;
    const z = (rand() - 0.5) * 0.5;
    if (!inside(x, z, yaw)) continue;
    out.push({
      position: [x, floorY + layer * 2.9, z],
      rotation: [(rand() - 0.5) * 0.3, yaw, (rand() - 0.5) * 0.35],
    });
  }
  return out;
}

/** Where the hero pouch sits before it rises: on top of the pile, centred. */
export const HERO_POUCH_SEAT: PouchPlacement = {
  position: [0.02, TIN.tray.floor + POUCH.thickness * (0.5 + 0.85 * 3.0), -0.03],
  rotation: [0.06, 0.42, -0.08],
};

// ---------------------------------------------------------------------------
// Instanced pile
// ---------------------------------------------------------------------------

interface PouchPileProps {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  shadows: boolean;
}

export function PouchPile({ geometry, material, shadows }: PouchPileProps) {
  const count = POUCH.count - 1; // plus the hero pouch = POUCH.count
  const layout = useMemo(() => buildPileLayout(count), [count]);

  const setMatrices = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    layout.forEach((p, i) => {
      dummy.position.set(...p.position);
      dummy.rotation.set(...p.rotation);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  return (
    <instancedMesh
      ref={setMatrices}
      args={[geometry, material, count]}
      castShadow={shadows}
      receiveShadow={shadows}
      frustumCulled={false}
    />
  );
}
