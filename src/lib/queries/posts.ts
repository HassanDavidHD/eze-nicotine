import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Post } from "@/types/database";
import { MOCK_POSTS } from "./mock-content";

const byDateDesc = (a: Post, b: Post) => (b.published_at ?? "").localeCompare(a.published_at ?? "");

export async function getPublishedPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  if (!isSupabaseConfigured()) return [...MOCK_POSTS].sort(byDateDesc);
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (error) throw new Error(`[posts] getPublishedPosts: ${error.message}`);
  return data ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post:${slug}`);

  if (!isSupabaseConfigured()) return MOCK_POSTS.find((p) => p.slug === slug) ?? null;
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`[posts] getPostBySlug: ${error.message}`);
  return data ?? null;
}

export async function getPostSlugs(): Promise<string[]> {
  const posts = await getPublishedPosts();
  return posts.map((p) => p.slug);
}

/** Same category first, then newest; never the post itself. */
export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const posts = await getPublishedPosts();
  const others = posts.filter((p) => p.id !== post.id);
  const same = others.filter((p) => p.category === post.category);
  const rest = others.filter((p) => p.category !== post.category);
  return [...same, ...rest].slice(0, limit);
}

export function postCategories(posts: Post[]): string[] {
  return Array.from(new Set(posts.map((p) => p.category)));
}
