"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Post } from "@/types/database";
import { BlogCard } from "./BlogCard";

const ALL = "All";

/** /blog listing with category tabs; cards reflow with Motion `layout`. */
export function BlogGrid({ posts, categories }: { posts: Post[]; categories: string[] }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [active, setActive] = useState<string>(ALL);
  const visible = active === ALL ? posts : posts.filter((p) => p.category === active);

  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 34 };

  return (
    <LayoutGroup id="blog-grid">
      <div className="flex flex-wrap gap-2 rounded-full bg-eze-dark/[0.04] p-1" role="tablist" aria-label="Post categories">
        {[ALL, ...categories].map((c) => {
          const on = c === active;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(c)}
              className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${on ? "text-white" : "text-eze-dark/70 hover:text-eze-dark"}`}
            >
              {on && <motion.span layoutId="blog-tab-indicator" className="absolute inset-0 rounded-full bg-eze-teal" transition={spring} />}
              <span className="relative">{c}</span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" transition={spring}>
        <AnimatePresence initial={!reduced} mode="popLayout">
          {visible.map((p, i) => (
            <motion.li
              key={p.id}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: { ...spring, delay: Math.min(i, 8) * 0.06 } }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
              transition={spring}
            >
              <BlogCard post={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {visible.length === 0 && <p className="mt-10 text-eze-dark/60">No posts in this category yet.</p>}
    </LayoutGroup>
  );
}
