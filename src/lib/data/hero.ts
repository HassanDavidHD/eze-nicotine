/**
 * View model for the 3D hero. Built from the typed catalog rows
 * (`flavors` + `product_variants`) so the scene re-themes per flavor
 * (tin colour, name, strength) with no code changes.
 */

import type { BarsCount, FlavorWithVariants } from "@/types/database";
import { getPrimaryFlavor } from "./catalog";

export interface HeroVariant {
  id: string;
  sku: string;
  barsCount: BarsCount;
  strengthLabel: string;
  nicotineMg: number;
  pricePkr: number;
  pouchesPerCan: number;
  inStock: boolean;
}

export interface HeroProduct {
  /** Display name, e.g. "eze Frozen Mint". */
  name: string;
  flavor: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  themeHex: string;
  secondaryHex: string;
  variants: HeroVariant[];
}

export function toHeroProduct(flavor: FlavorWithVariants): HeroProduct {
  return {
    name: `eze ${flavor.name}`,
    flavor: flavor.name,
    slug: flavor.slug,
    tagline: flavor.tagline,
    description: flavor.description,
    themeHex: flavor.theme_hex,
    secondaryHex: flavor.secondary_hex,
    variants: flavor.variants
      .slice()
      .sort((a, b) => a.bars_count - b.bars_count)
      .map((v) => ({
        id: v.id,
        sku: v.sku,
        barsCount: v.bars_count,
        strengthLabel: v.strength_label,
        nicotineMg: Number(v.nicotine_mg),
        pricePkr: v.price_pkr,
        pouchesPerCan: v.pouches_per_can,
        inStock: v.stock_qty > 0,
      })),
  };
}

/** The launch flavor as shown in the hero close-up, or null if none is active. */
export async function getHeroProduct(): Promise<HeroProduct | null> {
  const primary = await getPrimaryFlavor();
  return primary ? toHeroProduct(primary) : null;
}
