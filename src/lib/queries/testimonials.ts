import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Testimonial } from "@/types/database";
import { MOCK_TESTIMONIALS } from "./mock-content";

/**
 * Approved customer reviews, newest first. With Supabase configured only real,
 * approved rows are returned. Without it, development placeholders are shown
 * so the section can be designed and tested (see MOCK_TESTIMONIALS).
 */
export async function getApprovedTestimonials(limit = 24): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");

  if (!isSupabaseConfigured()) return MOCK_TESTIMONIALS.slice(0, limit);
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`[testimonials] getApprovedTestimonials: ${error.message}`);
  return data ?? [];
}
