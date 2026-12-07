"use server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient, createServiceClient } from "@/lib/supabase/server";
import type { TestimonialInsert } from "@/types/database";

export type ReviewFieldErrors = Partial<Record<"name" | "area" | "rating" | "quote" | "orderNumber" | "form", string>>;

export type SubmitReviewResult =
  | { ok: true; persisted: boolean; name: string }
  | { ok: false; message: string; errors: ReviewFieldErrors };

const ORDER_NUMBER_RE = /^EZE-[A-Z0-9]{4}$/;

function clean(value: FormDataEntryValue | null, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Submit a customer review. Always inserted with is_approved = false; reviews
 * appear on the site only after manual approval in the dashboard.
 * If an order number is given it is linked to the order when a service-role
 * key is available (the anon role cannot read orders).
 */
export async function submitReview(_prev: SubmitReviewResult | null, formData: FormData): Promise<SubmitReviewResult> {
  // Honeypot: bots fill every field.
  if (clean(formData.get("website"), 10)) return { ok: true, persisted: false, name: "" };

  const errors: ReviewFieldErrors = {};
  const name = clean(formData.get("name"), 60);
  const area = clean(formData.get("area"), 80);
  const rating = Number(formData.get("rating"));
  const quote = clean(formData.get("quote"), 400).replace(/\s+/g, " ");
  const orderNumber = clean(formData.get("orderNumber"), 12).toUpperCase();

  if (name.length < 2) errors.name = "Please enter your name.";
  if (area.length < 2) errors.area = "Which area of Peshawar are you in?";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Pick a star rating.";
  if (quote.length < 10) errors.quote = "Tell us a little more (at least 10 characters).";
  if (orderNumber && !ORDER_NUMBER_RE.test(orderNumber)) errors.orderNumber = "Order numbers look like EZE-AB12.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  if (!isSupabaseConfigured()) {
    console.warn("[reviews] Supabase not configured — review NOT saved.");
    return { ok: true, persisted: false, name };
  }

  let orderId: string | null = null;
  if (orderNumber) {
    const admin = createServiceClient();
    if (admin) {
      const { data } = await admin.from("orders").select("id").eq("order_number", orderNumber).maybeSingle();
      orderId = data?.id ?? null;
      if (!orderId) return { ok: false, message: "We could not find that order number.", errors: { orderNumber: "Check the number on your confirmation, or leave it blank." } };
    }
  }

  const row: TestimonialInsert = { name, area, rating, quote, order_id: orderId, is_approved: false };
  const { error } = await createPublicClient().from("testimonials").insert(row);
  if (error) {
    console.error("[reviews] insert failed:", error);
    return { ok: false, message: "We couldn't save your review right now. Please try again.", errors: { form: error.message } };
  }
  return { ok: true, persisted: true, name };
}
