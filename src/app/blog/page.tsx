import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { WordReveal } from "@/components/ui/WordReveal";
import { LowPolyBackground } from "@/components/ui/LowPolyBackground";
import { getPublishedPosts, postCategories } from "@/lib/queries/posts";

export const metadata: Metadata = {
  title: "Journal | eze nicotine pouches",
  description: "Guides on nicotine pouches in Pakistan: how to use them, what the strength bars mean, delivery in Peshawar and factual comparisons with VELO and ZYN.",
  alternates: { canonical: "/blog" },
  openGraph: { title: "The eze journal", description: "Short reads on nicotine pouches, strengths, flavours and delivery in Pakistan.", type: "website", url: "/blog" },
};

export default async function BlogIndexPage() {
  const posts = await getPublishedPosts();
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white">
        <section className="relative isolate overflow-hidden text-white">
          <LowPolyBackground className="-z-10" />
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 sm:px-6 sm:pb-24 sm:pt-28">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">Journal</p>
            <WordReveal as="h1" text="The eze journal" className="mt-3 font-heading text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl" />
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Short, factual reads on nicotine pouches: how to use them, what the bars mean, delivery in Peshawar and honest comparisons.
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          {posts.length ? <BlogGrid posts={posts} categories={postCategories(posts)} /> : <p className="text-eze-dark/60">No posts yet. Check back soon.</p>}
        </div>
      </main>
      <Footer />
    </>
  );
}
