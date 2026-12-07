"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Check, ShoppingBag } from "lucide-react";
import { StrengthBars } from "@/components/ui/StrengthBars";
import { LowPolyBackground } from "@/components/ui/LowPolyBackground";
import { useCartStore } from "@/store/cart";
import { useSelectionStore } from "@/store/selection";
import type { BarsCount, ProductVariant } from "@/types/database";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface CanScrollShowcaseProps {
  flavor: { name: string; slug: string; tagline: string | null };
  variants: ProductVariant[];
  deliveryEta?: string;
}

const CALLOUTS = [
  "cold, clean-cut and low-key.",
  "20 tobacco-free slim pouches. Zero smoke, zero stain.",
  "Precision nicotine release — pick 3 Bars (10mg) or 5 Bars (14mg).",
];

const POUCH_COUNT = 20;

/**
 * Scroll-driven tin showcase.
 *
 * A 320vh scroll track with a native CSS sticky viewport inside it. GSAP
 * ScrollTrigger (scrub: true) is attached to the track and only drives the
 * timeline — nothing is pinned by GSAP. The tin and Stage 1 copy are fully
 * visible before any scroll.
 */
export function CanScrollShowcase({ flavor, variants, deliveryEta }: CanScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tinRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const heroPouchRef = useRef<HTMLDivElement>(null);
  const heroShadowRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  const selectedBars = useSelectionStore((s) => s.selectedBars);
  const setSelectedBars = useSelectionStore((s) => s.setSelectedBars);
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const sorted = [...variants].sort((a, b) => a.bars_count - b.bars_count);
  const selected = sorted.find((v) => v.bars_count === selectedBars) ?? sorted[0];

  useGSAP(
    () => {
      const container = containerRef.current;
      const tin = tinRef.current;
      const lid = lidRef.current;
      const pouch = heroPouchRef.current;
      const shadow = heroShadowRef.current;
      const card = cardRef.current;
      const [text1, text2, text3] = calloutRefs.current;
      if (!container || !tin || !lid || !pouch || !shadow || !card || !text1 || !text2 || !text3) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 1024px)",
          mobile: "(max-width: 1023px)",
        },
        (ctx) => {
          const { reduce, desktop } = ctx.conditions as { reduce: boolean; desktop: boolean; mobile: boolean };
          const tinSize = () => tin.offsetHeight;

          // Resting pose — closed tin viewed from slightly above. Visible at once.
          gsap.set(tin, { rotateX: 18, rotateY: -14, rotateZ: -4, x: 0, y: 0, scale: 1, transformOrigin: "50% 50%" });
          gsap.set(lid, { rotateX: 0, y: 0, z: 0, transformOrigin: "50% 0%" });
          gsap.set(pouch, { xPercent: -50, yPercent: -50, y: 0, z: 0, scale: 1, rotate: 0 });
          gsap.set(shadow, { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 });
          gsap.set([text2, text3], { autoAlpha: 0, y: 40 });
          gsap.set(card, { autoAlpha: 0 });

          const settledTin = {
            x: desktop ? "-22vw" : 0,
            y: desktop ? "6vh" : "-9vh",
            scale: desktop ? 0.88 : 0.56,
            rotateX: 20,
            rotateY: 0,
            rotateZ: 0,
          };
          const raisedPouch = { y: () => -tinSize() * 0.58, z: 110, scale: 1.35, rotate: -8 };
          const LID_OPEN = 100;

          if (reduce) {
            gsap.set(container, { height: "auto" });
            gsap.set(stageRef.current, { position: "relative", top: 0 });
            gsap.set(tin, settledTin);
            gsap.set(lid, { rotateX: LID_OPEN, y: -tinSize() * 0.08, z: 30 });
            gsap.set(pouch, raisedPouch);
            gsap.set(shadow, { opacity: 0.45, scale: 1.2 });
            gsap.set([text1, text2], { autoAlpha: 0 });
            gsap.set(text3, { autoAlpha: 1, y: 0 });
            gsap.set(card, { autoAlpha: 1, x: 0, y: 0 });
            return;
          }

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: container,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          // ---- Stage 1 (0–25): closed tin swings and tilts, headline visible -------
          tl.to(tin, { rotateY: 16, rotateZ: 4, rotateX: 24, y: () => -tinSize() * 0.06, duration: 25, ease: "sine.inOut" }, 0)
            .to(text1, { autoAlpha: 0, y: -40, duration: 6, ease: "power2.in" }, 19);

          // ---- Stage 2 (25–55): lid lifts off the base, then swings fully open ------
          tl.to(tin, { rotateY: 0, rotateZ: 0, rotateX: 30, y: () => tinSize() * 0.12, duration: 12, ease: "sine.inOut" }, 25)
            .to(lid, { y: () => -tinSize() * 0.08, z: 30, duration: 8, ease: "power2.out" }, 25)
            .to(lid, { rotateX: LID_OPEN, duration: 22, ease: "power1.inOut" }, 31)
            .fromTo(text2, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 6, ease: "power2.out" }, 29)
            .to(text2, { autoAlpha: 0, y: -40, duration: 6, ease: "power2.in" }, 50);

          // ---- Stage 3 (55–85): one pouch rises clearly out of the tin -------------
          tl.to(pouch, { ...raisedPouch, duration: 26, ease: "power1.out" }, 55)
            .to(shadow, { opacity: 0.55, scale: 1.4, duration: 26 }, 55)
            .fromTo(text3, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 6, ease: "power2.out" }, 58)
            .to(text3, { autoAlpha: 0, y: -40, duration: 5, ease: "power2.in" }, 81);

          // ---- Stage 4 (85–100): tin settles beside the quick-select card ----------
          tl.to(tin, { ...settledTin, duration: 15, ease: "power1.inOut" }, 85)
            .to(shadow, { opacity: 0.45, scale: 1.2, duration: 15 }, 85)
            .fromTo(
              card,
              { autoAlpha: 0, x: desktop ? 80 : 0, y: desktop ? 0 : 60 },
              { autoAlpha: 1, x: 0, y: 0, duration: 12, ease: "power2.out" },
              88,
            );

          // Re-measure once fonts/layout settle so the scrub range is exact.
          const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
          const onLoad = () => ScrollTrigger.refresh();
          window.addEventListener("load", onLoad);
          return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("load", onLoad);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  const handleAdd = () => {
    if (!selected) return;
    addItem({
      variantId: selected.id,
      sku: selected.sku,
      flavorName: flavor.name,
      flavorSlug: flavor.slug,
      barsCount: selected.bars_count,
      strengthLabel: selected.strength_label,
      nicotineMg: Number(selected.nicotine_mg),
      unitPricePkr: selected.price_pkr,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section
      ref={containerRef}
      className="relative h-[320vh] bg-eze-emerald text-white"
      aria-label={`${flavor.name} tin showcase`}
    >
      {/* Sticky viewport: top-16 clears the 4rem sticky navbar. */}
      <div ref={stageRef} className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden">
        <LowPolyBackground />

        <div className="relative flex h-full w-full items-center justify-center">
          {/* Stage copy */}
          <div className="pointer-events-none absolute inset-x-0 top-[4vh] z-20 grid place-items-center px-6 lg:inset-x-auto lg:left-[6vw] lg:top-1/2 lg:w-[32vw] lg:-translate-y-1/2 lg:place-items-start lg:px-0">
            {CALLOUTS.map((text, i) => (
              <p
                key={text}
                ref={(el) => {
                  calloutRefs.current[i] = el;
                }}
                className="col-start-1 row-start-1 max-w-md text-center font-heading text-2xl font-bold leading-tight tracking-tight drop-shadow-[0_2px_14px_rgba(6,40,39,0.45)] sm:text-3xl lg:text-left lg:text-[2.6rem] lg:leading-[1.1]"
              >
                {text}
              </p>
            ))}
          </div>

          {/* Tin */}
          <div className="relative z-10 perspective-[1400px]">
            <Tin
              ref={tinRef}
              lidRef={lidRef}
              heroPouchRef={heroPouchRef}
              heroShadowRef={heroShadowRef}
              selectedBars={selectedBars}
              flavorName={flavor.name}
            />
          </div>

          {/* Quick-select card (enters at Stage 4; GSAP sets it hidden on mount) */}
          <div
            ref={cardRef}
            className="absolute inset-x-4 bottom-4 z-30 sm:inset-x-auto sm:w-[26rem] lg:bottom-auto lg:right-[8vw] lg:top-1/2 lg:-translate-y-1/2"
          >
            <div className="rounded-3xl bg-white p-5 text-eze-dark shadow-2xl shadow-eze-dark/40 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">Quick select</p>
                  <h3 className="mt-1 font-heading text-2xl font-extrabold lowercase tracking-tight">
                    eze {flavor.name.toLowerCase()}
                  </h3>
                  {flavor.tagline && <p className="text-sm text-eze-dark/60">{flavor.tagline}</p>}
                </div>
                <StrengthBars activeBars={selectedBars} tone="onLight" size="md" strengthLabel={selected?.strength_label} />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Strength">
                {sorted.map((v) => {
                  const active = v.bars_count === selectedBars;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedBars(v.bars_count as BarsCount)}
                      className={`rounded-2xl border-2 p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${
                        active ? "border-eze-teal bg-eze-teal/5" : "border-eze-dark/10 hover:border-eze-teal/50"
                      }`}
                    >
                      <StrengthBars activeBars={v.bars_count} tone="onLight" size="sm" strengthLabel={v.strength_label} />
                      <p className="mt-2 font-heading text-base font-bold">{v.bars_count} Bars</p>
                      <p className="text-xs text-eze-dark/60">
                        {v.strength_label} · {Number(v.nicotine_mg)}mg
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-heading text-2xl font-extrabold">
                    PKR {selected ? selected.price_pkr.toLocaleString("en-PK") : "—"}
                  </p>
                  <p className="text-xs text-eze-dark/60">
                    {selected?.pouches_per_can ?? 20} pouches · {deliveryEta ?? "Cash on Delivery"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!selected}
                  className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-eze-teal px-5 text-sm font-bold text-white transition hover:bg-eze-emerald disabled:opacity-50"
                >
                  {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
                  {added ? "Added" : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Tin: layered CSS 3D-perspective round tin. Always visible.
// ---------------------------------------------------------------------------

interface TinProps {
  ref: React.Ref<HTMLDivElement>;
  lidRef: React.Ref<HTMLDivElement>;
  heroPouchRef: React.Ref<HTMLDivElement>;
  heroShadowRef: React.Ref<HTMLDivElement>;
  selectedBars: BarsCount;
  flavorName: string;
}

function Tin({ ref, lidRef, heroPouchRef, heroShadowRef, selectedBars, flavorName }: TinProps) {
  return (
    <div
      ref={ref}
      className="relative h-[280px] w-[280px] transform-3d will-change-transform lg:h-[340px] lg:w-[340px]"
    >
      {/* Ground shadow */}
      <div className="absolute left-1/2 top-[90%] h-[16%] w-[88%] -translate-x-1/2 rounded-[50%] bg-eze-dark/55 blur-xl" />

      {/* Cylinder side: stacked offset discs read as the tin's metal wall */}
      <div className="absolute inset-0 translate-y-[9%] rounded-full bg-[#03302f]" />
      <div className="absolute inset-0 translate-y-[6%] rounded-full bg-[linear-gradient(90deg,#03302f_0%,#005552_22%,#008B85_50%,#005552_78%,#03302f_100%)]" />
      <div className="absolute inset-0 translate-y-[3%] rounded-full bg-[linear-gradient(90deg,#04403e_0%,#007672_25%,#0DA8A2_50%,#007672_75%,#04403e_100%)]" />

      {/* Open interior (revealed as the lid lifts) */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,#0b5a57_0%,#073e3c_70%,#052d2c_100%)] shadow-[inset_0_10px_26px_rgba(0,0,0,0.55)]">
        {/* White catch-lid rim */}
        <div className="absolute inset-[3%] rounded-full border-[6px] border-white/90 shadow-[inset_0_0_0_3px_rgba(24,184,178,0.6),0_2px_6px_rgba(0,0,0,0.3)]" />
        <div className="absolute inset-[9%] rounded-full bg-[radial-gradient(circle_at_50%_40%,#0a4e4b_0%,#063a38_100%)] shadow-[inset_0_6px_18px_rgba(0,0,0,0.6)]" />

        {/* 20 slim pouches fanned in the tray */}
        <div className="absolute inset-[11%] rounded-full">
          {Array.from({ length: POUCH_COUNT }, (_, i) => (
            <div
              key={i}
              className="pouch-texture absolute left-1/2 top-1/2 h-[12%] w-[44%] rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.35)] ring-1 ring-eze-dark/10"
              style={{
                transform: `translate(-50%, -50%) rotate(${(360 / POUCH_COUNT) * i}deg) translateX(22%)`,
              }}
            />
          ))}
        </div>

        {/* Hero pouch + its elevation shadow (GSAP owns their transforms) */}
        <div
          ref={heroShadowRef}
          className="absolute left-1/2 top-1/2 h-[16%] w-[48%] rounded-full bg-eze-dark/70 blur-lg"
          style={{ transform: "translate(-50%, -50%)", opacity: 0 }}
        />
        <div
          ref={heroPouchRef}
          className="pouch-texture absolute left-1/2 top-1/2 h-[15%] w-[46%] rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.35)] ring-1 ring-eze-dark/15 will-change-transform"
          style={{ transform: "translate(-50%, -50%)" }}
        >
          <span className="absolute inset-x-[10%] top-1/2 h-px -translate-y-1/2 bg-eze-dark/10" />
          <span className="absolute left-[10%] top-1/2 -translate-y-1/2 font-heading text-[9px] font-extrabold lowercase tracking-tight text-eze-teal/70">
            eze
          </span>
        </div>
      </div>

      {/* Lid, hinged on its back (top) edge */}
      <div ref={lidRef} className="absolute inset-0 transform-3d will-change-transform" style={{ transformOrigin: "50% 0%" }}>
        {/* Lid face — flat, non-overlapping typography */}
        <div className="tin-sheen absolute inset-0 rounded-full shadow-[0_18px_40px_rgba(6,40,39,0.45),inset_0_0_0_6px_rgba(255,255,255,0.08),inset_0_0_0_7px_rgba(6,40,39,0.25)] backface-hidden">
          <div className="absolute inset-[6%] rounded-full border border-white/25" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <span className="font-heading text-[64px] font-extrabold lowercase leading-none tracking-[-0.06em] drop-shadow-[0_2px_0_rgba(6,40,39,0.35)] lg:text-[78px]">
              eze
            </span>
            <StrengthBars activeBars={selectedBars} tone="onDark" size="lg" className="mt-2" />
            <span className="mt-3 font-heading text-[12px] font-bold uppercase tracking-[0.38em] lg:text-[13px]">
              {flavorName}
            </span>
            <span className="mt-2.5 rounded-full border border-white/45 px-3 py-1 font-heading text-[8px] font-semibold uppercase tracking-[0.22em] text-white/90 lg:text-[9px]">
              Nicotine Pouches
            </span>
          </div>
        </div>

        {/* Lid underside, seen once it swings open */}
        <div
          className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,#c9dedd_0deg,#eef7f6_70deg,#b9d2d0_150deg,#e6f1f0_230deg,#c3d9d7_300deg,#c9dedd_360deg)] shadow-[inset_0_0_0_6px_rgba(255,255,255,0.9)] backface-hidden"
          style={{ transform: "rotateX(180deg)" }}
        >
          <div className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_50%_40%,#0f8f89_0%,#007672_60%,#055a57_100%)] shadow-[inset_0_6px_16px_rgba(0,0,0,0.35)]" />
          <div className="absolute inset-[13%] rounded-full border border-white/20" />
        </div>
      </div>
    </div>
  );
}

export default CanScrollShowcase;
