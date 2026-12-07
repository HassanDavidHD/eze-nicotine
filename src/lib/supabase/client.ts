"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getSupabasePublicEnv } from "./env";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

/**
 * Browser-side Supabase client (singleton). Returns null when Supabase is not
 * configured so client components can degrade gracefully during local UI work.
 */
export function createClient() {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  if (!browserClient) {
    browserClient = createBrowserClient<Database>(env.url, env.anonKey);
  }
  return browserClient;
}
