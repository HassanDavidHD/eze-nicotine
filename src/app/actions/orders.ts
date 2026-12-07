"use server";

import { calculateDeliveryFee, getCityBySlug, getFlavors, getVariantsByIds } from "@/lib/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { OrderInsert, OrderItem } from "@/types/database";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface CodOrderLineInput {
  variantId: string;
  quantity: number;
}

export interface CodOrderInput {
  customerName: string;
  customerPhone: string;
  citySlug: string;
  area: string;
  fullAddress: string;
  notes?: string;
  items: CodOrderLineInput[];
}

export interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  area: string;
  fullAddress: string;
  items: OrderItem[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  paymentMethod: "COD";
  deliveryEta: string;
  /** false when Supabase is not configured and the order was not saved. */
  persisted: boolean;
}

export type CodOrderFieldErrors = Partial<
  Record<keyof CodOrderInput | "form", string>
>;

export type CreateCodOrderResult =
  | { ok: true; order: OrderConfirmation }
  | { ok: false; message: string; errors: CodOrderFieldErrors };

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const MAX_LINES = 20;
const MAX_QTY_PER_LINE = 10;

/** Pakistani mobile: 03XX-XXXXXXX (dash optional on input, enforced on output). */
const PK_MOBILE_RE = /^03\d{2}-?\d{7}$/;

/** Normalise "+92 3xx…", "923xx…", "03xxxxxxxxx" → "03XX-XXXXXXX". */
export async function normalizePakistaniPhone(raw: string): Promise<string | null> {
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("92") && digits.length === 12) digits = `0${digits.slice(2)}`;
  if (!PK_MOBILE_RE.test(digits)) return null;
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

interface ValidatedInput {
  customerName: string;
  customerPhone: string;
  citySlug: string;
  area: string;
  fullAddress: string;
  notes: string | null;
  items: CodOrderLineInput[];
}

async function validateInput(
  input: CodOrderInput,
): Promise<{ data: ValidatedInput } | { errors: CodOrderFieldErrors }> {
  const errors: CodOrderFieldErrors = {};

  const customerName = clean(input.customerName, 80);
  if (customerName.length < 2) errors.customerName = "Please enter your full name.";

  const customerPhone = await normalizePakistaniPhone(clean(input.customerPhone, 20));
  if (!customerPhone) errors.customerPhone = "Enter a valid mobile number, e.g. 03XX-XXXXXXX.";

  const citySlug = clean(input.citySlug, 60).toLowerCase();
  if (!citySlug) errors.citySlug = "Please select your city.";

  const area = clean(input.area, 80);
  if (!area) errors.area = "Please select or enter your area.";

  const fullAddress = clean(input.fullAddress, 300);
  if (fullAddress.length < 10) errors.fullAddress = "Please enter a complete delivery address.";

  const notesRaw = clean(input.notes, 300);
  const notes = notesRaw.length ? notesRaw : null;

  const items = Array.isArray(input.items) ? input.items : [];
  if (items.length === 0) {
    errors.items = "Your cart is empty.";
  } else if (items.length > MAX_LINES) {
    errors.items = `You can order at most ${MAX_LINES} different items.`;
  } else if (
    items.some(
      (l) =>
        typeof l.variantId !== "string" ||
        !l.variantId ||
        !Number.isInteger(l.quantity) ||
        l.quantity < 1 ||
        l.quantity > MAX_QTY_PER_LINE,
    )
  ) {
    errors.items = `Each item must have a quantity between 1 and ${MAX_QTY_PER_LINE}.`;
  }

  if (Object.keys(errors).length) return { errors };

  return {
    data: {
      customerName,
      customerPhone: customerPhone!,
      citySlug,
      area,
      fullAddress,
      notes,
      items,
    },
  };
}

// ---------------------------------------------------------------------------
// Order number: EZE-XXXX (unambiguous uppercase alphanumerics)
// ---------------------------------------------------------------------------

const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

function generateOrderNumber(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let code = "";
  for (const b of bytes) code += ORDER_ALPHABET[b % ORDER_ALPHABET.length];
  return `EZE-${code}`;
}

// ---------------------------------------------------------------------------
// Server Action
// ---------------------------------------------------------------------------

/**
 * Create a guest Cash-on-Delivery order.
 *
 * Prices are never trusted from the client: each variant is re-read from the
 * catalog and the totals are recomputed server-side. Returns a confirmation
 * payload shaped for the UI, never the raw DB row.
 */
export async function createCodOrder(input: CodOrderInput): Promise<CreateCodOrderResult> {
  const validated = await validateInput(input);
  if ("errors" in validated) {
    return { ok: false, message: "Please fix the highlighted fields.", errors: validated.errors };
  }
  const data = validated.data;

  // --- Resolve city --------------------------------------------------------
  const city = await getCityBySlug(data.citySlug);
  if (!city) {
    return { ok: false, message: "Unknown city.", errors: { citySlug: "Please select a valid city." } };
  }
  if (!city.is_launched) {
    return {
      ok: false,
      message: `We're not delivering to ${city.city_name} yet.`,
      errors: { citySlug: `${city.city_name} is coming soon. Delivery currently available in launched cities only.` },
    };
  }

  // --- Re-price cart from trusted catalog ---------------------------------
  // Merge duplicate lines for the same variant.
  const qtyByVariant = new Map<string, number>();
  for (const line of data.items) {
    qtyByVariant.set(line.variantId, (qtyByVariant.get(line.variantId) ?? 0) + line.quantity);
  }

  const [variants, flavors] = await Promise.all([
    getVariantsByIds([...qtyByVariant.keys()]),
    getFlavors(),
  ]);
  const flavorById = new Map(flavors.map((f) => [f.id, f]));

  if (variants.length !== qtyByVariant.size) {
    return { ok: false, message: "One or more items are no longer available.", errors: { items: "Please refresh your cart." } };
  }

  const items: OrderItem[] = [];
  for (const variant of variants) {
    const flavor = flavorById.get(variant.flavor_id);
    if (!flavor || !flavor.is_active) {
      return { ok: false, message: "One or more items are not available for purchase.", errors: { items: `${flavor?.name ?? "An item"} is not currently available.` } };
    }
    const quantity = qtyByVariant.get(variant.id)!;
    if (quantity > MAX_QTY_PER_LINE) {
      return { ok: false, message: "Quantity too high.", errors: { items: `Max ${MAX_QTY_PER_LINE} per item.` } };
    }
    if (variant.stock_qty < quantity) {
      return { ok: false, message: "Insufficient stock.", errors: { items: `Only ${variant.stock_qty} left of ${flavor.name} ${variant.bars_count}-Bar.` } };
    }
    items.push({
      variant_id: variant.id,
      sku: variant.sku,
      flavor_name: flavor.name,
      bars_count: variant.bars_count,
      strength_label: variant.strength_label,
      unit_price_pkr: variant.price_pkr,
      quantity,
      line_total_pkr: variant.price_pkr * quantity,
    });
  }

  const subtotalPkr = items.reduce((sum, i) => sum + i.line_total_pkr, 0);
  const deliveryFeePkr = calculateDeliveryFee(city, subtotalPkr);
  const totalPkr = subtotalPkr + deliveryFeePkr;

  const buildConfirmation = (orderNumber: string, persisted: boolean): OrderConfirmation => ({
    orderNumber,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    city: city.city_name,
    area: data.area,
    fullAddress: data.fullAddress,
    items,
    subtotalPkr,
    deliveryFeePkr,
    totalPkr,
    paymentMethod: "COD",
    deliveryEta: city.delivery_eta,
    persisted,
  });

  // --- No database yet: return a mock confirmation so the UI flow works ----
  if (!isSupabaseConfigured()) {
    console.warn("[orders] Supabase not configured — order NOT persisted (mock confirmation returned).");
    return { ok: true, order: buildConfirmation(generateOrderNumber(), false) };
  }

  // --- Insert (anon role: RLS allows INSERT only, so no .select()) --------
  const supabase = await createClient();
  const MAX_ATTEMPTS = 5;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const orderNumber = generateOrderNumber();
    const row: OrderInsert = {
      order_number: orderNumber,
      customer_name: data.customerName,
      customer_phone: data.customerPhone,
      city_slug: city.slug,
      area: data.area,
      full_address: data.fullAddress,
      items,
      subtotal_pkr: subtotalPkr,
      delivery_fee_pkr: deliveryFeePkr,
      total_pkr: totalPkr,
      payment_method: "COD",
      status: "pending",
      notes: data.notes,
    };

    const { error } = await supabase.from("orders").insert(row);

    if (!error) return { ok: true, order: buildConfirmation(orderNumber, true) };

    // 23505 = unique_violation on order_number → try a fresh number.
    if (error.code === "23505" && attempt < MAX_ATTEMPTS - 1) continue;

    console.error("[orders] insert failed:", error);
    return {
      ok: false,
      message: "We couldn't place your order right now. Please try again or WhatsApp us.",
      errors: { form: error.message },
    };
  }

  return {
    ok: false,
    message: "We couldn't generate an order number. Please try again.",
    errors: { form: "order_number collision" },
  };
}

// ---------------------------------------------------------------------------
// FormData adapter for <form action> / useActionState
// ---------------------------------------------------------------------------

/**
 * Wraps `createCodOrder` for React's `useActionState`. Expects a hidden
 * `items` field containing JSON: [{ "variantId": "...", "quantity": 1 }].
 */
export async function createCodOrderFromForm(
  _prevState: CreateCodOrderResult | null,
  formData: FormData,
): Promise<CreateCodOrderResult> {
  let items: CodOrderLineInput[] = [];
  try {
    const parsed: unknown = JSON.parse(String(formData.get("items") ?? "[]"));
    if (Array.isArray(parsed)) {
      items = parsed.map((l) => ({
        variantId: String((l as { variantId?: unknown })?.variantId ?? ""),
        quantity: Number((l as { quantity?: unknown })?.quantity ?? 0),
      }));
    }
  } catch {
    return { ok: false, message: "Your cart could not be read.", errors: { items: "Please refresh and try again." } };
  }

  return createCodOrder({
    customerName: String(formData.get("customerName") ?? ""),
    customerPhone: String(formData.get("customerPhone") ?? ""),
    citySlug: String(formData.get("citySlug") ?? ""),
    area: String(formData.get("area") ?? ""),
    fullAddress: String(formData.get("fullAddress") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    items,
  });
}
