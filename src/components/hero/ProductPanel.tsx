"use client";

import { useState, type RefObject } from "react";
import { motion } from "motion/react";
import { Check, ShoppingBag } from "lucide-react";
import { StrengthBars } from "@/components/ui/StrengthBars";
import { HealthWarning } from "@/components/compliance/HealthWarning";
import { useCartStore } from "@/store/cart";
import { useSelectionStore } from "@/store/selection";
import type { HeroProduct } from "@/lib/data/hero";
import { STRENGTH_TOTAL_BARS } from "@/lib/heroConfig";

interface ProductPanelProps {
  ref: RefObject<HTMLDivElement | null>;
  product: HeroProduct;
  deliveryEta?: string;
}

/**
 * Close-up overlay: flavor, strength selector, nicotine, price and CTA.
 * Its entrance is scrubbed by the master timeline (via `ref`); motion handles
 * the micro-interactions inside.
 */
export function ProductPanel({ ref, product, deliveryEta }: ProductPanelProps) {
  const selectedBars = useSelectionStore((s) => s.selectedBars);
  const setSelectedBars = useSelectionStore((s) => s.setSelectedBars);
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const selected = product.variants.find((v) => v.barsCount === selectedBars) ?? product.variants[0];

  const handleAdd = () => {
    if (!selected) return;
    addItem({
      variantId: selected.id,
      sku: selected.sku,
      flavorName: product.flavor,
      flavorSlug: product.slug,
      barsCount: selected.barsCount,
      strengthLabel: selected.strengthLabel,
      nicotineMg: selected.nicotineMg,
      unitPricePkr: selected.pricePkr,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      ref={ref}
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-30 opacity-0 sm:inset-x-auto sm:right-6 sm:w-[25rem] md:bottom-auto md:right-[6vw] md:top-1/2 md:-translate-y-1/2 lg:w-[27rem]"
      style={{ visibility: "hidden" }}
    >
      <div className="rounded-3xl bg-white/95 p-5 text-eze-dark shadow-2xl shadow-eze-dark/40 backdrop-blur sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">{product.flavor}</p>
        <h2 className="mt-1 font-heading text-3xl font-extrabold lowercase tracking-tight">
          eze {product.flavor.toLowerCase()}
        </h2>
        {product.tagline && <p className="mt-1 text-sm text-eze-dark/60">{product.tagline}</p>}

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-eze-dark/60">Strength</p>
          <StrengthBars
            activeBars={selectedBars}
            totalBars={STRENGTH_TOTAL_BARS}
            tone="onLight"
            size="md"
            strengthLabel={selected?.strengthLabel}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Strength">
          {product.variants.map((v) => {
            const active = v.barsCount === selectedBars;
            return (
              <motion.button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedBars(v.barsCount)}
                whileTap={{ scale: 0.97 }}
                className={`relative rounded-2xl border-2 p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${
                  active ? "border-eze-teal bg-eze-teal/5" : "border-eze-dark/10 hover:border-eze-teal/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-strength-pill"
                    className="absolute right-2 top-2 rounded-full bg-eze-teal px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                  >
                    Selected
                  </motion.span>
                )}
                <StrengthBars activeBars={v.barsCount} totalBars={STRENGTH_TOTAL_BARS} tone="onLight" size="sm" />
                <p className="mt-2 font-heading text-base font-bold">{v.barsCount} Bars</p>
                <p className="text-xs text-eze-dark/60">
                  {v.strengthLabel} · {v.nicotineMg}mg
                </p>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-heading text-2xl font-extrabold">
              PKR {selected ? selected.pricePkr.toLocaleString("en-PK") : "—"}
            </p>
            <p className="text-xs text-eze-dark/60">
              {selected?.pouchesPerCan ?? 20} pouches · {deliveryEta ?? "Cash on Delivery"}
            </p>
          </div>
          <motion.button
            type="button"
            onClick={handleAdd}
            disabled={!selected || !selected.inStock}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-eze-teal px-5 text-sm font-bold text-white transition-colors hover:bg-eze-emerald disabled:opacity-50"
          >
            {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
            {added ? "Added" : "Add to Cart"}
          </motion.button>
        </div>

        <HealthWarning className="mt-4" />
      </div>
    </div>
  );
}
