import { getSupabasePublicEnv } from "@/lib/supabase/env";

/** "8 Dec 2026" style date for post listings. */
export function formatPostDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function isSvgUrl(url: string | null): boolean {
  return !!url && /\.svg(\?|#|$)/i.test(url);
}

/** Resolve a cover reference to a URL: full URL, site path, or a "blog" bucket path. Client-safe. */
export function coverUrl(cover: string | null): string | null {
  if (!cover) return null;
  if (/^https?:\/\//.test(cover) || cover.startsWith("/")) return cover;
  const env = getSupabasePublicEnv();
  return env ? `${env.url}/storage/v1/object/public/blog/${cover}` : null;
}
