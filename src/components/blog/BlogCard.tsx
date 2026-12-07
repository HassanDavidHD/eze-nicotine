import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import type { Post } from "@/types/database";
import { coverUrl, formatPostDate, isSvgUrl } from "@/lib/format";

/**
 * Post card used by the homepage journal and /blog. Server-safe.
 * `data-blog-card` / `data-blog-cover` are hooks for the GSAP parallax.
 */
export function BlogCard({ post, className = "", sizes = "(min-width: 1024px) 26rem, 82vw" }: { post: Post; className?: string; sizes?: string }) {
  const cover = coverUrl(post.cover_image);
  return (
    <Link
      href={`/blog/${post.slug}`}
      data-blog-card
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-eze-dark/10 bg-white shadow-[0_1px_0_rgba(6,40,39,0.04)] transition-shadow hover:shadow-[0_24px_48px_-28px_rgba(6,40,39,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${className}`}
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-eze-teal/10">
        {cover && (
          <Image
            src={cover}
            alt=""
            fill
            sizes={sizes}
            unoptimized={isSvgUrl(cover)}
            data-blog-cover
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-eze-emerald backdrop-blur">
          {post.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-xl font-extrabold leading-snug tracking-tight text-eze-dark transition-colors group-hover:text-eze-teal">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-eze-dark/65">{post.excerpt}</p>
        <p className="mt-auto flex items-center gap-3 pt-5 text-xs font-medium text-eze-dark/50">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {post.read_time} min read
          </span>
          <span aria-hidden>·</span>
          <time dateTime={post.published_at ?? undefined}>{formatPostDate(post.published_at)}</time>
        </p>
      </div>
    </Link>
  );
}
