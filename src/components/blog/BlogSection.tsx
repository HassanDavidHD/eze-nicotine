import { getPublishedPosts } from "@/lib/queries/posts";
import { BlogHorizontal } from "./BlogHorizontal";

/** Homepage journal strip. Server component: fetches posts, client island does the motion. */
export async function BlogSection() {
  const posts = (await getPublishedPosts()).slice(0, 8);
  if (posts.length === 0) return null;
  return (
    <section id="journal" className="scroll-mt-20 bg-white py-20 lg:py-0" aria-labelledby="journal-title">
      <BlogHorizontal posts={posts} />
    </section>
  );
}
