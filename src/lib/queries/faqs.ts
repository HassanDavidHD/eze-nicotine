import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Faq } from "@/types/database";
import { MOCK_FAQS } from "./mock-content";

/**
 * Published FAQs, ordered by category then sort_order.
 * Without Supabase the seed drafts are returned (flagged by is_published=false)
 * so the section can be reviewed locally; with Supabase, RLS only ever returns
 * published rows.
 */
export async function getPublishedFaqs(): Promise<Faq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("faqs");

  if (!isSupabaseConfigured()) {
    return [...MOCK_FAQS].sort((a, b) => a.category.localeCompare(b.category) || a.sort_order - b.sort_order);
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("is_published", true)
    .order("category")
    .order("sort_order");
  if (error) throw new Error(`[faqs] getPublishedFaqs: ${error.message}`);
  return data ?? [];
}
