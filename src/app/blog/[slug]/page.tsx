import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BlogCard } from "@/components/blog/BlogCard";
import { PostHero } from "@/components/blog/PostHero";
import { ArticleReveal } from "@/components/blog/ArticleReveal";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { RevealGrid } from "@/components/blog/RevealGrid";
import { PostCta } from "@/components/blog/PostCta";
import { getPostBySlug, getPostSlugs, getRelatedPosts } from "@/lib/queries/posts";
import { coverUrl } from "@/lib/format";
import { extractHeadings } from "@/lib/markdown";
import { COMPLIANCE } from "@/lib/siteConfig";
import type { Post } from "@/types/database";

type Props = { params: Promise<{ slug: string }> };

/**
 * Read the slug at the top of the route so unknown posts get a real 404
 * status. That ties the shell to one URL, so this route opts out of
 * instant (shared-shell) navigation. Listed slugs are still prerendered.
 */
export const instant = false;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found | eze" };
  const cover = coverUrl(post.cover_image);
  return {
    title: `${post.title} | eze journal`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      publishedTime: post.published_at ?? undefined,
      images: cover ? [{ url: cover, width: 1200, height: 800, alt: post.title }] : undefined,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
  };
}

const PROSE =
  "post-prose prose prose-lg max-w-3xl prose-headings:font-heading prose-headings:font-extrabold prose-headings:tracking-tight prose-headings:text-eze-dark prose-headings:scroll-mt-28 prose-p:text-eze-dark/80 prose-a:text-eze-teal prose-a:no-underline hover:prose-a:underline prose-strong:text-eze-dark prose-li:text-eze-dark/80 prose-li:marker:text-eze-teal prose-th:text-eze-dark prose-td:text-eze-dark/80 prose-blockquote:border-eze-teal prose-blockquote:bg-eze-teal/5 prose-blockquote:rounded-r-2xl prose-blockquote:py-1 prose-blockquote:not-italic prose-blockquote:text-eze-dark/75 prose-table:rounded-2xl prose-hr:border-eze-dark/10";

async function PostBody({ post }: { post: Post }) {
  const related = await getRelatedPosts(post);
  const headings = extractHeadings(post.content);
  const cover = coverUrl(post.cover_image);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: cover ?? undefined,
    datePublished: post.published_at ?? undefined,
    author: { "@type": "Organization", name: "eze" },
    publisher: { "@type": "Organization", name: "eze" },
    mainEntityOfPage: { "@type": "WebPage", "@id": `/blog/${post.slug}` },
    articleSection: post.category,
    timeRequired: `PT${post.read_time}M`,
  };

  return (
    <>
      <article className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div>
            <ArticleReveal id="post-body" className={PROSE}>
              <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]}>
                {post.content}
              </Markdown>
            </ArticleReveal>
            <p className="not-prose mt-12 max-w-3xl rounded-2xl border border-eze-dark/10 bg-eze-dark/[0.03] px-5 py-4 text-sm text-eze-dark/70">
              {COMPLIANCE.minimumAge}+ only. {COMPLIANCE.healthWarning}
            </p>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <TableOfContents headings={headings} />
            </div>
          </aside>
        </div>
      </article>

      <PostCta />

      {related.length > 0 && (
        <section className="py-20" aria-labelledby="related-title">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">More from the journal</p>
            <h2 id="related-title" className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-eze-dark sm:text-4xl">Keep reading</h2>
            <RevealGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" items={related.map((p) => <BlogCard key={p.id} post={p} />)} />
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  return (
    <>
      <Navbar />
      <ReadingProgress targetId="post-body" />
      <main className="flex-1 bg-white">
        <PostHero post={post} cover={coverUrl(post.cover_image)} />
        <Suspense fallback={<PostSkeleton />}>
          <PostBody post={post} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

function PostSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pt-20 sm:px-6" aria-hidden>
      <div className="h-7 w-2/3 max-w-xl rounded bg-eze-dark/10" />
      <div className="h-4 w-full max-w-3xl rounded bg-eze-dark/5" />
      <div className="h-4 w-5/6 max-w-3xl rounded bg-eze-dark/5" />
      <div className="h-4 w-4/6 max-w-3xl rounded bg-eze-dark/5" />
    </div>
  );
}
