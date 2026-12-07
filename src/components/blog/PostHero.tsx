"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Clock } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { WordReveal } from "@/components/ui/WordReveal";
import { LowPolyBackground } from "@/components/ui/LowPolyBackground";
import { formatPostDate, isSvgUrl } from "@/lib/format";
import type { Post } from "@/types/database";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const EASE = [0.22, 1, 0.36, 1] as const;
const item = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };

/**
 * Full-bleed post hero: cover image with scroll parallax, dark gradient
 * overlay, word-by-word title and staggered meta. Static under reduced motion.
 */
export function PostHero({ post, cover }: { post: Post; cover: string | null }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;
      const st = { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(mediaRef.current, { yPercent: 22, scale: 1.08, ease: "none", scrollTrigger: st });
      gsap.to(contentRef.current, { yPercent: 28, opacity: 0.15, ease: "none", scrollTrigger: st });
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  return (
    <section ref={rootRef} className="relative isolate flex min-h-[72vh] items-end overflow-hidden bg-eze-dark text-white">
      <div ref={mediaRef} className="absolute inset-0 -z-10 will-change-transform">
        {cover ? (
          <Image src={cover} alt="" fill priority sizes="100vw" unoptimized={isSvgUrl(cover)} className="object-cover" />
        ) : (
          <LowPolyBackground />
        )}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-eze-dark via-eze-dark/65 to-eze-dark/20" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-eze-dark to-transparent" aria-hidden />

      <motion.div
        ref={contentRef}
        className="mx-auto w-full max-w-6xl px-4 pb-14 pt-32 sm:px-6 sm:pb-20"
        initial={reduced ? false : "hidden"}
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
      >
        <motion.div variants={item}>
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Journal
          </Link>
        </motion.div>
        <motion.div variants={item} className="mt-6">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-eze-mint backdrop-blur">
            {post.category}
          </span>
        </motion.div>
        <WordReveal
          as="h1"
          text={post.title}
          className="mt-5 max-w-4xl font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
        />
        <motion.p variants={item} className="mt-5 max-w-2xl text-lg text-white/75 sm:text-xl">
          {post.excerpt}
        </motion.p>
        <motion.p variants={item} className="mt-6 flex items-center gap-3 text-sm font-medium text-white/60">
          <time dateTime={post.published_at ?? undefined}>{formatPostDate(post.published_at)}</time>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-4 w-4" aria-hidden />
            {post.read_time} min read
          </span>
        </motion.p>
      </motion.div>
    </section>
  );
}
