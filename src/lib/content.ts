/** Shared, client-safe content constants (no server imports here). */
import type { FaqCategory } from "@/types/database";

export const FAQ_CATEGORIES: FaqCategory[] = ["Orders & Delivery", "Product", "Payment"];

/** Minimum approved reviews before the testimonial marquee is shown. */
export const MARQUEE_MIN_REVIEWS = 6;

export const WHATSAPP_URL = "https://wa.me/923000000000?text=Hi%20eze%2C%20I%20have%20a%20question";
