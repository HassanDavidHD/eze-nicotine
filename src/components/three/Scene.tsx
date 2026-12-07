"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { CAMERA, LIGHTING, POSE } from "@/lib/heroConfig";
import type { HeroProduct } from "@/lib/data/hero";
import { Tin } from "./Tin";
import { Glow } from "./Glow";
import { Effects } from "./Effects";
import { usePouchAssets } from "./Pouch";
import type { HeroSceneRefs } from "./types";

export interface SceneProps {
  product: HeroProduct;
  filledBars: number;
  isMobile: boolean;
  onReady: (refs: HeroSceneRefs) => void;
}

/**
 * R3F canvas for the hero. Lazy-loaded with `next/dynamic` (ssr: false) from
 * PouchHero. Exposes its animatable objects through `onReady`; the master
 * GSAP timeline lives in PouchHero and tweens them directly.
 */
export default function Scene({ product, filledBars, isMobile, onReady }: SceneProps) {
  const cam = isMobile ? CAMERA.mobile : CAMERA.desktop;
  return (
    <Canvas
      dpr={[1, 2]}
      shadows={isMobile ? false : { enabled: true, type: THREE.PCFShadowMap }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.NeutralToneMapping,
      }}
      camera={{ fov: CAMERA.fov, position: [...cam.position], near: 0.1, far: 40 }}
      style={{ background: "transparent" }}
    >
      <Suspense fallback={null}>
        <SceneContent product={product} filledBars={filledBars} isMobile={isMobile} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _freeQuat = new THREE.Quaternion();

function SceneContent({ product, filledBars, isMobile, onReady }: SceneProps) {
  const floatRef = useRef<THREE.Group>(null);
  const yawRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const anchorRef = useRef<THREE.Object3D>(null);
  const heroPouchRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<HeroSceneRefs["glow"] | null>(null);

  const pouchFree = useMemo(() => new THREE.Object3D(), []);
  const pouchMix = useMemo(() => ({ value: 0 }), []);
  const floatAmp = useMemo(() => ({ value: 1 }), []);
  const pouch = usePouchAssets();

  const registerGlow = useCallback((g: HeroSceneRefs["glow"]) => {
    glowRef.current = g;
  }, []);

  // Camera pose (re-applied when the breakpoint flips)
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const cam = isMobile ? CAMERA.mobile : CAMERA.desktop;
    const [px, py, pz] = cam.position;
    const [tx, ty, tz] = cam.target;
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [camera, isMobile]);

  // Hand the animatable objects to PouchHero once everything is mounted.
  useEffect(() => {
    let raf = 0;
    const tryReady = () => {
      if (floatRef.current && yawRef.current && tiltRef.current && lidRef.current && glowRef.current) {
        onReady({
          floatGroup: floatRef.current,
          yaw: yawRef.current,
          tilt: tiltRef.current,
          lid: lidRef.current,
          pouchFree,
          pouchMix,
          floatAmp,
          glow: glowRef.current,
        });
      } else {
        raf = requestAnimationFrame(tryReady);
      }
    };
    tryReady();
    return () => cancelAnimationFrame(raf);
  }, [onReady, pouchFree, pouchMix, floatAmp]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Idle float on top of whatever the timeline set.
    const f = floatRef.current;
    if (f) {
      const a = POSE.float.amplitude * floatAmp.value;
      f.position.y = Math.sin(t * POSE.float.speed) * a;
      f.rotation.z = Math.sin(t * POSE.float.speed * 0.6) * 0.25 * a;
    }
    // Hero pouch: blend between its seat in the tray and the free pose.
    const hp = heroPouchRef.current;
    const anchor = anchorRef.current;
    if (hp && anchor) {
      anchor.getWorldPosition(_pos);
      anchor.getWorldQuaternion(_quat);
      anchor.getWorldScale(_scale);
      _freeQuat.setFromEuler(pouchFree.rotation);
      const k = pouchMix.value;
      hp.position.lerpVectors(_pos, pouchFree.position, k);
      hp.quaternion.slerpQuaternions(_quat, _freeQuat, k);
      hp.scale.lerpVectors(_scale, pouchFree.scale, k);
    }
  });

  const shadows = !isMobile;

  return (
    <>
      <ambientLight intensity={LIGHTING.ambient} />
      <directionalLight
        position={[...LIGHTING.key.position]}
        intensity={LIGHTING.key.intensity}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.1}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
      />
      {!isMobile && (
        <>
          <directionalLight position={[...LIGHTING.rim.position]} intensity={LIGHTING.rim.intensity} color={LIGHTING.rim.color} />
          <directionalLight position={[...LIGHTING.fill.position]} intensity={LIGHTING.fill.intensity} />
        </>
      )}

      {/* Procedural studio environment: no HDR download, no network flash. */}
      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={3} position={[-6, 3, 4]} rotation={[0, Math.PI / 3, 0]} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#BDF7F2" position={[5, 2, -5]} rotation={[0, -Math.PI / 1.4, 0]} scale={[4, 3, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#7FE8E0" position={[0, -3, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 6, 1]} />
      </Environment>

      <group ref={floatRef}>
        <group ref={yawRef}>
          <group ref={tiltRef} rotation={[POSE.reveal.tilt, 0, 0]}>
            <Tin
              tinColor={product.themeHex}
              flavorName={product.flavor}
              filledBars={filledBars}
              shadows={shadows}
              lidRef={lidRef}
              anchorRef={anchorRef}
              pouchGeometry={pouch.geometry}
              pouchMaterial={pouch.material}
            />
            <Glow register={registerGlow} />
          </group>
        </group>
      </group>

      {/* Hero pouch lives in world space so it can travel to the camera. */}
      <mesh ref={heroPouchRef} geometry={pouch.geometry} material={pouch.material} castShadow={shadows} />

      {!isMobile && (
        <ContactShadows
          position={[0, LIGHTING.contactShadow.y, 0]}
          opacity={LIGHTING.contactShadow.opacity}
          scale={LIGHTING.contactShadow.scale}
          blur={LIGHTING.contactShadow.blur}
          far={LIGHTING.contactShadow.far}
          resolution={512}
          color="#031a1a"
        />
      )}

      {LIGHTING.bloom.enabled && !isMobile && <Effects />}
    </>
  );
}
