/**
 * Server-side catalog data layer.
 *
 * Every function reads from Supabase when NEXT_PUBLIC_SUPABASE_URL is
 * configured, and falls back to the mock data below otherwise, so the UI can
 * be built and previewed before a database exists. The mock data mirrors
 * `supabase/seed.sql` exactly.
 */

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  DeliveryCity,
  Flavor,
  FlavorWithVariants,
  ProductVariant,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Mock data (mirrors supabase/seed.sql)
// ---------------------------------------------------------------------------

const MOCK_CREATED_AT = "2025-12-01T00:00:00.000Z";

export const MOCK_FLAVORS: Flavor[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Frozen Mint",
    slug: "frozen-mint",
    tagline: "cold, clean-cut and low-key.",
    description:
      "A crisp, icy mint with a clean finish. Tobacco-free nicotine pouches that sit discreetly under the lip — no smoke, no spit, no fuss.",
    theme_hex: "#009B95",
    secondary_hex: "#007672",
    is_active: true,
    is_coming_soon: false,
    sort_order: 1,
    created_at: MOCK_CREATED_AT,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "Arctic Berry",
    slug: "arctic-berry",
    tagline: "coming soon.",
    description: "Chilled mixed berry with a cool mint undertone. Coming soon.",
    theme_hex: "#3E4C8F",
    secondary_hex: "#2B3566",
    is_active: false,
    is_coming_soon: true,
    sort_order: 2,
    created_at: MOCK_CREATED_AT,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    name: "Citrus Chill",
    slug: "citrus-chill",
    tagline: "coming soon.",
    description: "Bright citrus zest over an icy base. Coming soon.",
    theme_hex: "#E3A21A",
    secondary_hex: "#B37F12",
    is_active: false,
    is_coming_soon: true,
    sort_order: 3,
    created_at: MOCK_CREATED_AT,
  },
];

export const MOCK_VARIANTS: ProductVariant[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    flavor_id: "00000000-0000-4000-8000-000000000001",
    bars_count: 3,
    strength_label: "Smooth",
    nicotine_mg: 10,
    pouches_per_can: 20,
    price_pkr: 850,
    compare_at_price_pkr: null,
    stock_qty: 100,
    sku: "EZE-FM-3B",
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    flavor_id: "00000000-0000-4000-8000-000000000001",
    bars_count: 5,
    strength_label: "Intense",
    nicotine_mg: 14,
    pouches_per_can: 20,
    price_pkr: 900,
    compare_at_price_pkr: null,
    stock_qty: 100,
    sku: "EZE-FM-5B",
  },
];

const CITY_META = (city: string) =>
  `Order eze Frozen Mint nicotine pouches in ${city} with Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.`;

export const MOCK_CITIES: DeliveryCity[] = [
  {
    id: "00000000-0000-4000-8000-000000000201",
    city_name: "Peshawar",
    slug: "peshawar",
    province: "Khyber Pakhtunkhwa",
    delivery_eta: "Same-Day Express Delivery in Peshawar",
    cod_fee_pkr: 150,
    free_delivery_threshold_pkr: 1700,
    popular_areas: [
      "Hayatabad",
      "University Town",
      "Saddar",
      "Peshawar Cantt",
      "Warsak Road",
      "DHA Peshawar",
      "GT Road",
    ],
    seo_title:
      "Buy Nicotine Pouches in Peshawar | EZE Frozen Mint (VELO & ZYN Alternative)",
    seo_meta_desc:
      "Order eze Frozen Mint nicotine pouches in Peshawar with same-day Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.",
    is_launched: true,
    sort_order: 1,
  },
  {
    id: "00000000-0000-4000-8000-000000000202",
    city_name: "Islamabad",
    slug: "islamabad",
    province: "Islamabad Capital Territory",
    delivery_eta: "1–2 Day Delivery in Islamabad",
    cod_fee_pkr: 200,
    free_delivery_threshold_pkr: 2000,
    popular_areas: ["F-6", "F-7", "F-10", "F-11", "E-11", "G-9", "G-10", "G-11", "I-8", "Bahria Town", "DHA Islamabad"],
    seo_title:
      "Buy Nicotine Pouches in Islamabad | EZE Frozen Mint (VELO & ZYN Alternative)",
    seo_meta_desc: CITY_META("Islamabad"),
    is_launched: false,
    sort_order: 2,
  },
  {
    id: "00000000-0000-4000-8000-000000000203",
    city_name: "Lahore",
    slug: "lahore",
    province: "Punjab",
    delivery_eta: "1–2 Day Delivery in Lahore",
    cod_fee_pkr: 200,
    free_delivery_threshold_pkr: 2000,
    popular_areas: ["DHA Lahore", "Gulberg", "Model Town", "Johar Town", "Bahria Town", "Cantt", "Askari", "Wapda Town"],
    seo_title:
      "Buy Nicotine Pouches in Lahore | EZE Frozen Mint (VELO & ZYN Alternative)",
    seo_meta_desc: CITY_META("Lahore"),
    is_launched: false,
    sort_order: 3,
  },
  {
    id: "00000000-0000-4000-8000-000000000204",
    city_name: "Karachi",
    slug: "karachi",
    province: "Sindh",
    delivery_eta: "2–3 Day Delivery in Karachi",
    cod_fee_pkr: 250,
    free_delivery_threshold_pkr: 2500,
    popular_areas: ["DHA Karachi", "Clifton", "Gulshan-e-Iqbal", "Bahadurabad", "PECHS", "North Nazimabad", "Gulistan-e-Johar", "Bahria Town"],
    seo_title:
      "Buy Nicotine Pouches in Karachi | EZE Frozen Mint (VELO & ZYN Alternative)",
    seo_meta_desc: CITY_META("Karachi"),
    is_launched: false,
    sort_order: 4,
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const bySortOrder = <T extends { sort_order: number }>(a: T, b: T) =>
  a.sort_order - b.sort_order;

function attachVariants(
  flavors: Flavor[],
  variants: ProductVariant[],
): FlavorWithVariants[] {
  return flavors.map((flavor) => ({
    ...flavor,
    variants: variants
      .filter((v) => v.flavor_id === flavor.id)
      .sort((a, b) => a.bars_count - b.bars_count),
  }));
}

function fail(context: string, error: { message: string }): never {
  throw new Error(`[catalog] ${context}: ${error.message}`);
}

// ---------------------------------------------------------------------------
// Flavors
// ---------------------------------------------------------------------------

/** All flavors (active + coming soon), ordered for the flavor selector. */
export async function getFlavors(): Promise<Flavor[]> {
  if (!isSupabaseConfigured()) return [...MOCK_FLAVORS].sort(bySortOrder);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("flavors")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) fail("getFlavors", error);
  return data ?? [];
}

/** Every flavor with its variants attached. Coming-soon flavors have []. */
export async function getFlavorsWithVariants(): Promise<FlavorWithVariants[]> {
  if (!isSupabaseConfigured()) {
    return attachVariants([...MOCK_FLAVORS].sort(bySortOrder), MOCK_VARIANTS);
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("flavors")
    .select("*, variants:product_variants(*)")
    .order("sort_order", { ascending: true });

  if (error) fail("getFlavorsWithVariants", error);

  return (data ?? []).map((row) => {
    const { variants, ...flavor } = row as Flavor & { variants: ProductVariant[] | null };
    return {
      ...flavor,
      variants: [...(variants ?? [])].sort((a, b) => a.bars_count - b.bars_count),
    };
  });
}

/** Only purchasable flavors (is_active = true). */
export async function getActiveFlavorsWithVariants(): Promise<FlavorWithVariants[]> {
  const all = await getFlavorsWithVariants();
  return all.filter((f) => f.is_active);
}

/** The primary launch flavor (lowest sort_order among active). */
export async function getPrimaryFlavor(): Promise<FlavorWithVariants | null> {
  const active = await getActiveFlavorsWithVariants();
  return active[0] ?? null;
}

export async function getFlavorBySlug(slug: string): Promise<FlavorWithVariants | null> {
  if (!isSupabaseConfigured()) {
    const flavor = MOCK_FLAVORS.find((f) => f.slug === slug);
    return flavor ? attachVariants([flavor], MOCK_VARIANTS)[0] : null;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("flavors")
    .select("*, variants:product_variants(*)")
    .eq("slug", slug)
    .maybeSingle();

  if (error) fail("getFlavorBySlug", error);
  if (!data) return null;

  const { variants, ...flavor } = data as Flavor & { variants: ProductVariant[] | null };
  return {
    ...flavor,
    variants: [...(variants ?? [])].sort((a, b) => a.bars_count - b.bars_count),
  };
}

// ---------------------------------------------------------------------------
// Variants
// ---------------------------------------------------------------------------

/** Fetch variants by id — used by checkout to re-price the cart server-side. */
export async function getVariantsByIds(ids: string[]): Promise<ProductVariant[]> {
  const unique = Array.from(new Set(ids)).filter(Boolean);
  if (unique.length === 0) return [];

  if (!isSupabaseConfigured()) {
    return MOCK_VARIANTS.filter((v) => unique.includes(v.id));
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("product_variants")
    .select("*")
    .in("id", unique);

  if (error) fail("getVariantsByIds", error);
  return data ?? [];
}

// ---------------------------------------------------------------------------
// Delivery cities
// ---------------------------------------------------------------------------

/** All configured cities, launched or not (for SEO routes + admin). */
export async function getDeliveryCities(): Promise<DeliveryCity[]> {
  if (!isSupabaseConfigured()) return [...MOCK_CITIES].sort(bySortOrder);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("delivery_cities")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) fail("getDeliveryCities", error);
  return data ?? [];
}

/** Cities currently open for COD delivery (checkout dropdown). */
export async function getLaunchedCities(): Promise<DeliveryCity[]> {
  const all = await getDeliveryCities();
  return all.filter((c) => c.is_launched);
}

export async function getCityBySlug(slug: string): Promise<DeliveryCity | null> {
  if (!isSupabaseConfigured()) {
    return MOCK_CITIES.find((c) => c.slug === slug) ?? null;
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("delivery_cities")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) fail("getCityBySlug", error);
  return data ?? null;
}

/**
 * Delivery fee for a city given the order subtotal.
 * Free when subtotal reaches the city's threshold, otherwise the COD fee.
 */
export function calculateDeliveryFee(city: DeliveryCity, subtotalPkr: number): number {
  return subtotalPkr >= city.free_delivery_threshold_pkr ? 0 : city.cod_fee_pkr;
}

// ---------------------------------------------------------------------------
// Aggregated, cached storefront payload
// ---------------------------------------------------------------------------

export interface CatalogData {
  flavors: FlavorWithVariants[];
  cities: DeliveryCity[];
}

/**
 * Everything the storefront needs in one cached call. Cached for hours and
 * tagged "catalog" so an admin action can `revalidateTag("catalog")` after
 * flipping a flavor or city live in Supabase.
 */
export async function getCatalogData(): Promise<CatalogData> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [flavors, cities] = await Promise.all([
    getFlavorsWithVariants(),
    getDeliveryCities(),
  ]);
  return { flavors, cities };
}
