"use client";

import { Suspense, useEffect, useMemo, useState, type RefObject } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { HERO_COLORS, MODEL, TIN } from "@/lib/heroConfig";
import { createSideTexture, SIDE_THETA_START } from "./textures";
import { Lid } from "./Lid";
import { HERO_POUCH_SEAT, PouchPile } from "./Pouch";

export interface TinProps {
  tinColor: string;
  flavorName: string;
  filledBars: number;
  shadows: boolean;
  /** Lid group: animated by the master timeline. */
  lidRef: RefObject<THREE.Group | null>;
  /** Empty object marking where the hero pouch sits before it rises. */
  anchorRef: RefObject<THREE.Object3D | null>;
  pouchGeometry: THREE.BufferGeometry;
  pouchMaterial: THREE.Material;
}

// ---------------------------------------------------------------------------
// Optional GLB swap: if /public/models/eze-tin.glb exists it replaces the
// procedural base, tray and lid. Node names are listed in MODEL.nodes.
// ---------------------------------------------------------------------------

let glbCheck: Promise<boolean> | null = null;
function glbAvailable(): Promise<boolean> {
  if (!glbCheck) {
    glbCheck = fetch(MODEL.glbPath, { method: "HEAD" })
      .then((r) => r.ok && !(r.headers.get("content-type") ?? "").includes("text/html"))
      .catch(() => false);
  }
  return glbCheck;
}

function useGlbAvailable() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    glbAvailable().then((ok) => alive && setAvailable(ok));
    return () => {
      alive = false;
    };
  }, []);
  return available;
}

function GlbTin({ lidRef, shadows }: Pick<TinProps, "lidRef" | "shadows">) {
  const { nodes } = useGLTF(MODEL.glbPath) as unknown as { nodes: Record<string, THREE.Object3D | undefined> };
  const base = nodes[MODEL.nodes.base];
  const tray = nodes[MODEL.nodes.tray];
  const lid = nodes[MODEL.nodes.lid];
  useEffect(() => {
    [base, tray, lid].forEach((o) =>
      o?.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = shadows;
          c.receiveShadow = shadows;
        }
      }),
    );
  }, [base, tray, lid, shadows]);
  return (
    <>
      {base && <primitive object={base} />}
      {tray && <primitive object={tray} />}
      <group ref={lidRef}>{lid && <primitive object={lid} />}</group>
    </>
  );
}

// ---------------------------------------------------------------------------
// Procedural base + tray
// ---------------------------------------------------------------------------

function ProceduralBase({ tinColor, flavorName, filledBars, shadows }: Pick<TinProps, "tinColor" | "flavorName" | "filledBars" | "shadows">) {
  const { radius, height, fillet, baseWallTop, tray } = TIN;
  const bottom = -height / 2;
  const wallBottom = bottom + fillet;
  const wallH = baseWallTop - wallBottom;

  const sideTexture = useMemo(
    () => createSideTexture({ tinColor, flavorName, filledBars }),
    [tinColor, flavorName, filledBars],
  );
  useEffect(() => () => sideTexture.dispose(), [sideTexture]);

  const paint = useMemo(
    () => new THREE.MeshStandardMaterial({ color: tinColor, roughness: 0.48, metalness: 0.14 }),
    [tinColor],
  );
  const printed = useMemo(
    () => new THREE.MeshStandardMaterial({ map: sideTexture, roughness: 0.5, metalness: 0.1 }),
    [sideTexture],
  );
  const plastic = useMemo(
    () => new THREE.MeshStandardMaterial({ color: HERO_COLORS.trayPlastic, roughness: 0.38, metalness: 0 }),
    [],
  );
  const plasticInner = useMemo(
    () => new THREE.MeshStandardMaterial({ color: HERO_COLORS.trayPlastic, roughness: 0.5, metalness: 0, side: THREE.BackSide }),
    [],
  );
  useEffect(() => () => { paint.dispose(); printed.dispose(); plastic.dispose(); plasticInner.dispose(); }, [paint, printed, plastic, plasticInner]);

  return (
    <group>
      {/* printed teal wall only; the fillet and bottom below are plain paint */}
      <mesh position={[0, wallBottom + wallH / 2, 0]} material={printed} castShadow={shadows} receiveShadow={shadows}>
        <cylinderGeometry args={[radius, radius, wallH, 128, 1, true, SIDE_THETA_START, Math.PI * 2]} />
      </mesh>
      {/* rounded bottom edge */}
      <mesh position={[0, wallBottom, 0]} rotation={[Math.PI / 2, 0, 0]} material={paint} castShadow={shadows}>
        <torusGeometry args={[radius - fillet, fillet, 24, 128]} />
      </mesh>
      {/* bottom */}
      <mesh position={[0, bottom, 0]} rotation={[Math.PI / 2, 0, 0]} material={paint}>
        <circleGeometry args={[radius - fillet, 96]} />
      </mesh>

      {/* white tray: outer wall, inner wall, floor, top ring and lip */}
      <mesh position={[0, (tray.bottom + tray.lipY) / 2, 0]} material={plastic} castShadow={shadows} receiveShadow={shadows}>
        <cylinderGeometry args={[tray.outerRadius, tray.outerRadius, tray.lipY - tray.bottom, 96, 1, true]} />
      </mesh>
      <mesh position={[0, (tray.floor + tray.lipY) / 2, 0]} material={plasticInner} receiveShadow={shadows}>
        <cylinderGeometry args={[tray.innerRadius, tray.innerRadius, tray.lipY - tray.floor, 96, 1, true]} />
      </mesh>
      <mesh position={[0, tray.floor, 0]} rotation={[-Math.PI / 2, 0, 0]} material={plastic} receiveShadow={shadows}>
        <circleGeometry args={[tray.innerRadius, 96]} />
      </mesh>
      <mesh position={[0, tray.lipY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={plastic} receiveShadow={shadows}>
        <ringGeometry args={[tray.innerRadius, tray.outerRadius, 96]} />
      </mesh>
      <mesh position={[0, tray.lipY, 0]} rotation={[Math.PI / 2, 0, 0]} material={plastic} castShadow={shadows}>
        <torusGeometry args={[tray.outerRadius - tray.lipTube * 0.6, tray.lipTube, 16, 128]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------------

export function Tin(props: TinProps) {
  const useGlb = useGlbAvailable();
  const { lidRef, anchorRef, pouchGeometry, pouchMaterial, shadows } = props;

  return (
    <group>
      {useGlb ? (
        <Suspense fallback={null}>
          <GlbTin lidRef={lidRef} shadows={shadows} />
        </Suspense>
      ) : (
        <>
          <ProceduralBase {...props} />
          <Lid ref={lidRef} tinColor={props.tinColor} flavorName={props.flavorName} filledBars={props.filledBars} shadows={shadows} />
        </>
      )}

      <PouchPile geometry={pouchGeometry} material={pouchMaterial} shadows={shadows} />
      <object3D ref={anchorRef} position={HERO_POUCH_SEAT.position} rotation={HERO_POUCH_SEAT.rotation} />
    </group>
  );
}
