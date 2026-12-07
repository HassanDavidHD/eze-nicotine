"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { StrengthBars } from "@/components/ui/StrengthBars";
import { useCartStore } from "@/store/cart";
import { useSelectionStore } from "@/store/selection";
import type { BarsCount, ProductVariant } from "@/types/database";

interface Props {
  flavor: { name: string; slug: string };
  variants: ProductVariant[];
}

export function FlavorCardActions({ flavor, variants }: Props) {
  const selectedBars = useSelectionStore((s) => s.selectedBars);
  const setSelectedBars = useSelectionStore((s) => s.setSelectedBars);
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const sorted = [...variants].sort((a, b) => a.bars_count - b.bars_count);
  const selected = sorted.find((v) => v.bars_count === selectedBars) ?? sorted[0];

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
    <div className="mt-5">
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Strength">
        {sorted.map((v) => {
          const active = v.bars_count === selectedBars;
          return (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelectedBars(v.bars_count as BarsCount)}
              className={`rounded-xl border-2 px-3 py-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${
                active ? "border-white bg-white/15" : "border-white/25 hover:border-white/60"
              }`}
            >
              <StrengthBars activeBars={v.bars_count} tone="onDark" size="sm" strengthLabel={v.strength_label} />
              <p className="mt-1.5 font-heading text-sm font-bold">{v.bars_count} Bars</p>
              <p className="text-[11px] text-white/70">
                {v.strength_label} · {Number(v.nicotine_mg)}mg
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="font-heading text-xl font-extrabold">
          PKR {selected ? selected.price_pkr.toLocaleString("en-PK") : "—"}
        </p>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selected}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-eze-dark transition hover:bg-eze-mint disabled:opacity-50"
        >
          {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
          {added ? "Added" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
