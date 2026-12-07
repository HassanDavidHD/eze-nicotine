import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getSupabasePublicEnv, getSupabaseServiceRoleKey } from "./env";

function requireEnv() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Supabase is not configured. Copy .env.local.example to .env.local and set " +
        "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return env;
}

/**
 * Cookie-aware Supabase client for Server Components, Server Actions and
 * Route Handlers. Reads/writes auth cookies via `@supabase/ssr`.
 *
 * Note: touching `cookies()` makes the surrounding render dynamic. For public
 * catalog reads that should be cacheable, prefer `createPublicClient()`.
 */
export async function createClient() {
  const { url, anonKey } = requireEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // Safe to ignore when a proxy/middleware refreshes sessions.
        }
      },
    },
  });
}

/**
 * Anonymous, stateless client for public catalog data (flavors, variants,
 * cities). No cookies, no session — safe inside cached/static renders.
 */
export function createPublicClient() {
  const { url, anonKey } = requireEnv();
  return createSupabaseClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Privileged client that bypasses RLS. Server-only. Use for admin tasks such
 * as reading or updating orders. Returns null if the key is not set.
 */
export function createServiceClient() {
  const { url } = requireEnv();
  const serviceKey = getSupabaseServiceRoleKey();
  if (!serviceKey) return null;
  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
