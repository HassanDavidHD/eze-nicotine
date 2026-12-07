"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import Link from "next/link";
import { Banknote, ChevronDown, Gauge, Zap } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useSelectionStore } from "@/store/selection";
import type { HeroProduct } from "@/lib/data/hero";
import {
  CAMERA,
  EASE,
  HERO_COLORS,
  MOBILE_QUERY,
  PHASES,
  POSE,
  SCROLL_LENGTH_VH,
  STRENGTH_TOTAL_BARS,
  TIMELINE_LENGTH,
} from "@/lib/heroConfig";
import type { HeroSceneRefs } from "@/components/three/types";
import { ProductPanel } from "./ProductPanel";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const BG = `linear-gradient(180deg, ${HERO_COLORS.bgFrom} 0%, ${HERO_COLORS.bgTo} 100%)`;

/** Suspense fallback: same gradient as the stage, so there is no white flash. */
function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center" style={{ background: BG }} aria-hidden>
      <div className="h-40 w-40 animate-pulse rounded-full bg-eze-mint/15 blur-2xl" />
    </div>
  );
}

const Scene = dynamic(() => import("@/components/three/Scene"), {
  ssr: false,
  loading: () => <SceneFallback />,
});

export interface PouchHeroProps {
  product: HeroProduct;
  deliveryEta?: string;
}

const dur = (p: { start: number; end: number }) => p.end - p.start;

/** World x (at z = 0) for a given fraction of the canvas width. */
function worldXAt(fraction: number, canvasEl: HTMLElement, isMobile: boolean) {
  const cam = isMobile ? CAMERA.mobile : CAMERA.desktop;
  const aspect = canvasEl.clientWidth / Math.max(1, canvasEl.clientHeight);
  const visibleWidth = 2 * cam.position[2] * Math.tan((CAMERA.fov * Math.PI) / 360) * aspect;
  return (fraction - 0.5) * visibleWidth;
}

const TRUST_ITEMS = [
  { icon: Zap, label: "Same-day in Peshawar" },
  { icon: Banknote, label: "Cash on Delivery" },
  { icon: Gauge, label: `Strength 3/${STRENGTH_TOTAL_BARS}` },
] as const;

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

/**
 * Scroll-driven 3D hero. The section is `SCROLL_LENGTH_VH` tall with a sticky
 * stage inside it; ONE GSAP timeline (scrub: true) drives the 3D objects and
 * the HTML overlays, split into labelled phases from `heroConfig`.
 */
export function PouchHero({ product, deliveryEta }: PouchHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Three.js objects are mutable by design (GSAP writes to them every frame),
  // so they live in a ref; the counter only re-runs the timeline setup.
  const sceneRefsRef = useRef<HeroSceneRefs | null>(null);
  const [sceneReady, setSceneReady] = useState(0);
  const onReady = useCallback((refs: HeroSceneRefs) => {
    sceneRefsRef.current = refs;
    setSceneReady((n) => n + 1);
  }, []);

  const isMobile = useMediaQuery(MOBILE_QUERY);
  // SSR-safe (false on the server and first paint, then the real value).
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const selectedBars = useSelectionStore((s) => s.selectedBars);

  const scrollVh = reducedMotion ? 100 : isMobile ? SCROLL_LENGTH_VH.mobile : SCROLL_LENGTH_VH.desktop;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const canvasWrap = canvasWrapRef.current;
      const headline = headlineRef.current;
      const hint = hintRef.current;
      const caption = captionRef.current;
      const panel = panelRef.current;
      if (!section || !canvasWrap || !headline || !hint || !caption || !panel) return;

      // Overlay defaults (visible before the scene is ready, so SSR shows copy)
      gsap.set(headline, { autoAlpha: 1, y: 0 });
      gsap.set(hint, { autoAlpha: 1 });
      gsap.set(caption, { autoAlpha: 0, y: 24 });
      gsap.set(panel, { autoAlpha: 0, x: isMobile ? 0 : 40, y: isMobile ? 40 : 0 });

      const sceneRefs = sceneRefsRef.current;
      if (!sceneRefs) return;
      const { floatGroup, yaw, tilt, lid, pouchFree, pouchMix, floatAmp, glow } = sceneRefs;
      const cu = isMobile ? POSE.closeUp.mobile : POSE.closeUp.desktop;

      // ---- Initial 3D state (REVEAL pose, closed tin) -------------------------
      gsap.set(yaw.rotation, { x: 0, y: POSE.reveal.yaw, z: 0 });
      const revealX = isMobile ? 0 : worldXAt(POSE.reveal.xFraction, canvasWrap, false);
      const revealScale = isMobile ? POSE.reveal.scale.mobile : POSE.reveal.scale.desktop;
      gsap.set(yaw.position, { x: revealX, y: 0, z: 0 });
      gsap.set(yaw.scale, { x: revealScale, y: revealScale, z: revealScale });
      gsap.set(tilt.rotation, { x: POSE.reveal.tilt, y: 0, z: 0 });
      gsap.set(tilt.position, { x: 0, y: isMobile ? POSE.reveal.mobileY : POSE.reveal.y, z: 0 });
      gsap.set(lid.position, { x: 0, y: 0, z: 0 });
      gsap.set(lid.rotation, { x: 0, y: 0, z: 0 });
      pouchFree.position.set(0, -0.1, 0.15);
      pouchFree.rotation.set(POSE.flat.tilt + 0.06, 0.42, 0);
      pouchFree.scale.setScalar(1);
      pouchMix.value = 0;
      floatAmp.value = 1;
      glow.ring.opacity = 0;
      glow.sprite.opacity = 0;
      glow.light.intensity = 0;


      // ---- prefers-reduced-motion: static, lit, open-tin render ---------------
      if (reducedMotion) {
        const rm = POSE.reducedMotion;
        gsap.set(yaw.rotation, { y: rm.tin.yaw });
        gsap.set(canvasWrap, { opacity: 1 });
        gsap.set(yaw.position, { x: isMobile ? 0 : rm.tin.x, y: rm.tin.y });
        gsap.set(yaw.scale, { x: rm.tin.scale, y: rm.tin.scale, z: rm.tin.scale });
        gsap.set(tilt.rotation, { x: rm.tin.tilt });
        gsap.set(tilt.position, { y: 0 });
        gsap.set(lid.position, { x: rm.lid.x, y: rm.lid.y, z: rm.lid.z });
        gsap.set(lid.rotation, { x: rm.lid.rotX, y: rm.lid.rotY, z: rm.lid.rotZ });
        pouchFree.position.set(isMobile ? 0 : rm.pouch.x, rm.pouch.y, 0.2);
        pouchFree.rotation.set(rm.pouch.rotX, rm.pouch.rotY, rm.pouch.rotZ);
        pouchMix.value = 1;
        floatAmp.value = 0;
        gsap.set(hint, { autoAlpha: 0 });
        gsap.set(headline, { autoAlpha: 0 });
        gsap.set(panel, { autoAlpha: 1, x: 0, y: 0 });
        return;
      }

      // Load intro (time-based): the tin fades and scales in once. Everything
      // after this is scrubbed to scroll. Uses the float group's scale so it
      // never fights the timeline, which owns yaw/tilt.
      const intro = gsap.timeline();
      intro
        .fromTo(canvasWrap, { opacity: 0 }, { opacity: 1, duration: POSE.intro.duration, ease: EASE.out }, 0)
        .fromTo(
          floatGroup.scale,
          { x: POSE.intro.fromScale, y: POSE.intro.fromScale, z: POSE.intro.fromScale },
          { x: 1, y: 1, z: 1, duration: POSE.intro.duration, ease: EASE.out },
          0,
        );

      // ---- Master timeline -----------------------------------------------------
      const tl = gsap.timeline({
        defaults: { ease: EASE.inOut },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      tl.set({}, {}, TIMELINE_LENGTH); // pin total length

      const P = PHASES;
      (Object.keys(P) as (keyof typeof P)[]).forEach((name) => tl.addLabel(name, P[name].start));

      // REVEAL: closed tin floats, front-facing; the scroll hint fades out
      tl.to(hint, { autoAlpha: 0, duration: 4, ease: EASE.in }, P.reveal.end - 2);

      // SPIN: 3/4 turn, then lay the tin flat ready to open
      const spinTurn = dur(P.spin) * 0.55;
      tl.to(yaw.rotation, { y: POSE.spin.yaw, duration: spinTurn, ease: EASE.inOut }, "spin")
        .to(headline, { autoAlpha: 0, y: -40, duration: 6, ease: EASE.in }, P.spin.start + 2)
        .to(tilt.rotation, { x: POSE.flat.tilt, duration: dur(P.spin) - spinTurn + 6, ease: EASE.soft }, P.spin.start + spinTurn)
        .to(tilt.position, { y: POSE.flat.y, duration: dur(P.spin) - spinTurn + 6, ease: EASE.soft }, "<")
        .to(yaw.rotation, { y: POSE.flat.yaw, duration: dur(P.spin) - spinTurn + 6, ease: EASE.soft }, "<")
        .to(yaw.position, { x: POSE.flat.x, duration: dur(P.spin) - spinTurn + 6, ease: EASE.soft }, "<")
        .to(yaw.scale, { x: 1, y: 1, z: 1, duration: dur(P.spin) - spinTurn + 6, ease: EASE.soft }, "<")
        .to(floatAmp, { value: 0.3, duration: dur(P.spin) - spinTurn + 6, ease: EASE.linear }, "<");

      // CRACK OPEN: lid lifts a few mm and tilts; mint light escapes the gap
      tl.to(lid.position, { y: POSE.crackOpen.lidY, duration: dur(P.crackOpen), ease: EASE.out }, "crackOpen")
        .to(lid.rotation, { x: POSE.crackOpen.lidTiltX, duration: dur(P.crackOpen), ease: EASE.out }, "crackOpen")
        .to(glow.ring, { opacity: POSE.crackOpen.glow, duration: dur(P.crackOpen), ease: EASE.out }, "crackOpen")
        .to(glow.sprite, { opacity: POSE.crackOpen.glow, duration: dur(P.crackOpen), ease: EASE.out }, "crackOpen")
        .to(glow.light, { intensity: POSE.crackOpen.glowLight, duration: dur(P.crackOpen), ease: EASE.out }, "crackOpen");

      // FULL OPEN: lid lifts off, rotates up and to the side; tray revealed
      const fo = POSE.fullOpen;
      tl.to(lid.position, { x: fo.lid.x, y: fo.lid.y, z: fo.lid.z, duration: dur(P.fullOpen), ease: EASE.soft }, "fullOpen")
        .to(lid.rotation, { x: fo.lid.rotX, y: fo.lid.rotY, z: fo.lid.rotZ, duration: dur(P.fullOpen), ease: EASE.soft }, "fullOpen")
        .to(glow.ring, { opacity: fo.glow, duration: dur(P.fullOpen) * 0.6, ease: EASE.inOut }, "fullOpen")
        .to(glow.sprite, { opacity: fo.glow, duration: dur(P.fullOpen) * 0.6, ease: EASE.inOut }, "fullOpen")
        .to(glow.light, { intensity: fo.glowLight, duration: dur(P.fullOpen) * 0.6, ease: EASE.inOut }, "fullOpen")
        .fromTo(caption, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 5, ease: EASE.out }, P.fullOpen.start + 4)
        .to(caption, { autoAlpha: 0, y: -24, duration: 4, ease: EASE.in }, P.fullOpen.end - 1);

      // POUCH OUT: one pouch rises and floats above the tin, turning slowly
      const po = POSE.pouchOut;
      tl.to(pouchMix, { value: 1, duration: dur(P.pouchOut) * 0.6, ease: EASE.out }, "pouchOut")
        .to(pouchFree.position, { y: po.y, duration: dur(P.pouchOut), ease: EASE.out }, "pouchOut")
        .to(pouchFree.rotation, { x: po.rotX, z: po.rotZ, duration: dur(P.pouchOut), ease: EASE.out }, "pouchOut")
        .to(pouchFree.rotation, { y: `+=${po.spin}`, duration: dur(P.pouchOut), ease: "power1.inOut" }, "pouchOut")
        .to(floatAmp, { value: 0.15, duration: dur(P.pouchOut), ease: EASE.linear }, "pouchOut");

      // CLOSE-UP: pouch to camera, horizontal; tin recedes; product copy in
      tl.to(pouchFree.position, { x: cu.pouch.x, y: cu.pouch.y, z: cu.pouch.z, duration: dur(P.closeUp), ease: EASE.soft }, "closeUp")
        .to(pouchFree.rotation, { x: cu.pouch.rotX, y: cu.pouch.rotY, z: cu.pouch.rotZ, duration: dur(P.closeUp), ease: EASE.soft }, "closeUp")
        .to(pouchFree.scale, { x: cu.pouch.scale, y: cu.pouch.scale, z: cu.pouch.scale, duration: dur(P.closeUp), ease: EASE.soft }, "closeUp")
        .to(yaw.position, { x: cu.tin.x, y: cu.tin.y, duration: dur(P.closeUp), ease: EASE.soft }, "closeUp")
        .to(yaw.scale, { x: cu.tin.scale, y: cu.tin.scale, z: cu.tin.scale, duration: dur(P.closeUp), ease: EASE.soft }, "closeUp")
        .to([glow.ring, glow.sprite], { opacity: POSE.closeUp.glow, duration: dur(P.closeUp) * 0.5 }, "closeUp")
        .to(glow.light, { intensity: POSE.closeUp.glowLight, duration: dur(P.closeUp) * 0.5 }, "closeUp")
        .to(floatAmp, { value: 0, duration: dur(P.closeUp) * 0.5, ease: EASE.linear }, "closeUp")
        .fromTo(
          panel,
          { autoAlpha: 0, x: isMobile ? 0 : 40, y: isMobile ? 40 : 0 },
          { autoAlpha: 1, x: 0, y: 0, duration: 8, ease: EASE.out },
          P.closeUp.start + 5,
        );

      // Re-measure once fonts/layout settle so the scrub range is exact.
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(raf);
        intro.kill();
      };
    },
    { scope: sectionRef, dependencies: [sceneReady, isMobile, reducedMotion] },
  );

  return (
    <section
      ref={sectionRef}
      className="relative text-white"
      style={{ height: `${scrollVh}vh`, background: BG }}
      aria-label={`${product.name} 3D showcase`}
    >
      {/* Sticky stage: top-16 clears the 4rem sticky navbar. */}
      <div className="sticky top-16 h-[calc(100dvh-4rem)] w-full overflow-hidden">
        {/* 3D canvas (lazy, client-only) */}
        <div ref={canvasWrapRef} className="absolute inset-0" style={{ opacity: 0 }}>
          <Scene product={product} filledBars={selectedBars} isMobile={isMobile} onReady={onReady} />
        </div>

        {/* REVEAL copy: two-column grid on desktop (text 45% / tin 55%), stacked on mobile */}
        <div
          ref={headlineRef}
          className="pointer-events-none absolute inset-0 z-20 grid grid-cols-1 content-start px-5 pt-[5vh] md:grid-cols-[45fr_55fr] md:content-center md:px-0 md:pt-0"
        >
          <motion.div
            className="flex flex-col items-center text-center md:items-start md:pl-[6vw] md:pr-6 md:text-left"
            variants={stagger}
            initial={reducedMotion ? false : "hidden"}
            animate="show"
          >
            <motion.span
              variants={fadeUp}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur"
            >
              {product.flavor} • Now in Peshawar
            </motion.span>
            <motion.h1
              variants={fadeUp}
              className="font-heading text-4xl font-extrabold leading-[1.05] tracking-tight drop-shadow-[0_2px_14px_rgba(6,40,39,0.45)] sm:text-5xl lg:text-6xl xl:text-7xl"
            >
              <span className="lowercase">eze</span> {product.flavor.toLowerCase()}.
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-3 max-w-md text-[15px] text-white/80 sm:text-lg md:mt-4">
              {product.tagline ?? "Tobacco-free nicotine pouches."} Nicotine pouches, delivered in Peshawar with Cash on
              Delivery.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="pointer-events-auto mt-5 flex flex-col items-center gap-3 sm:flex-row sm:gap-6 md:mt-7 md:items-center"
            >
              <Link
                href="/shop"
                prefetch={false}
                className="inline-flex h-12 items-center rounded-full bg-[#0F2A2A] px-6 text-sm font-bold text-white shadow-lg shadow-eze-dark/30 transition hover:bg-eze-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
              >
                Order Now – Cash on Delivery
              </Link>
              <Link
                href="/compare/velo-zyn"
                prefetch={false}
                className="text-sm font-semibold text-white/85 underline-offset-4 transition hover:text-white hover:underline"
              >
                Compare with VELO &amp; ZYN →
              </Link>
            </motion.div>

            <motion.ul variants={fadeUp} className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5 md:mt-6 md:justify-start" aria-label="Why eze">
              {TRUST_ITEMS.map(({ icon: Icon, label }) => (
                <li key={label} className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75">
                  <Icon className="h-3.5 w-3.5 text-eze-mint" aria-hidden />
                  {label}
                </li>
              ))}
            </motion.ul>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <div ref={hintRef} className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex flex-col items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">
          <span>Scroll to open</span>
          <motion.span
            animate={reducedMotion ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-4 w-4" aria-hidden />
          </motion.span>
        </div>

        {/* FULL OPEN caption */}
        <div
          ref={captionRef}
          className="pointer-events-none absolute inset-x-0 top-[7vh] z-20 px-6 text-center opacity-0 md:top-[10vh]"
          style={{ visibility: "hidden" }}
        >
          <p className="mx-auto max-w-xl font-heading text-2xl font-bold leading-tight tracking-tight drop-shadow-[0_2px_14px_rgba(6,40,39,0.45)] sm:text-3xl lg:text-4xl">
            20 slim pouches. Tobacco-free. Zero smoke, zero stain.
          </p>
        </div>

        {/* CLOSE-UP product panel */}
        <ProductPanel ref={panelRef} product={product} deliveryEta={deliveryEta} />
      </div>
    </section>
  );
}

export default PouchHero;
