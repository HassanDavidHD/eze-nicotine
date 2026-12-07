/**
 * Reads Supabase public env vars and tells callers whether a real backend is
 * configured. Placeholder values copied from `.env.local.example` count as
 * "not configured" so the app falls back to mock data instead of crashing.
 */

const PLACEHOLDER_FRAGMENTS = ["your-project-ref", "your-anon-key", "your-service-role-key"];

export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}

function isPlaceholder(value: string): boolean {
  return PLACEHOLDER_FRAGMENTS.some((p) => value.includes(p));
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  if (!url || !anonKey) return null;
  if (isPlaceholder(url) || isPlaceholder(anonKey)) return null;
  if (!/^https?:\/\//.test(url)) return null;

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null;
}

/** Server-only. Never exposed to the browser (no NEXT_PUBLIC_ prefix). */
export function getSupabaseServiceRoleKey(): string | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  return key && !isPlaceholder(key) ? key : null;
}
