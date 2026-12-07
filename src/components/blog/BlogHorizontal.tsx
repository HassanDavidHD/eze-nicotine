"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Post } from "@/types/database";
import { BlogCard } from "./BlogCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DESKTOP_QUERY = "(min-width: 1024px)";

function IntroPanel({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col justify-center ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">Journal</p>
      <h2 id="journal-title" className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-eze-dark sm:text-5xl">
        From the eze journal
      </h2>
      <p className="mt-4 max-w-sm text-eze-dark/65">
        How to use a pouch, what the bars mean, delivery in Peshawar and honest comparisons. Short reads, no fluff.
      </p>
      <Link
        href="/blog"
        className="mt-7 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-[#0F2A2A] px-6 text-sm font-bold text-white transition hover:bg-eze-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
      >
        View all posts
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}

/**
 * Desktop (≥1024px, motion allowed): pinned section, horizontal scrub with
 * per-card parallax + scale via `containerAnimation`, bottom progress bar.
 * Smaller screens: CSS scroll-snap carousel. Reduced motion: plain grid.
 */
export function BlogHorizontal({ posts }: { posts: Post[] }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinned = desktop && !reduced;

  useGSAP(
    () => {
      if (!pinned || !rootRef.current || !trackRef.current) return;
      const root = rootRef.current;
      const track = trackRef.current;
      const distance = () => track.scrollWidth - root.clientWidth;

      const scrollTween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          start: "top top",
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });

      track.querySelectorAll<HTMLElement>("[data-blog-card]").forEach((card) => {
        const cover = card.querySelector<HTMLElement>("[data-blog-cover]");
        gsap
          .timeline({
            scrollTrigger: { trigger: card, containerAnimation: scrollTween, start: "left right", end: "right left", scrub: true },
          })
          .fromTo(card, { scale: 0.92 }, { scale: 1, ease: "none" })
          .to(card, { scale: 0.92, ease: "none" });
        if (cover) {
          gsap.fromTo(
            cover,
            { xPercent: -7 },
            { xPercent: 7, ease: "none", scrollTrigger: { trigger: card, containerAnimation: scrollTween, start: "left right", end: "right left", scrub: true } },
          );
        }
      });

      // Cover images change the track width as they load.
      const onLoad = () => ScrollTrigger.refresh();
      track.querySelectorAll("img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", onLoad, { once: true });
      });
    },
    { scope: rootRef, dependencies: [pinned, posts.length] },
  );

  if (reduced) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <IntroPanel />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p.id}>
              <BlogCard post={p} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!desktop) {
    return (
      <div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <IntroPanel />
        </div>
        <ul className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Latest posts">
          {posts.map((p) => (
            <li key={p.id} className="w-[82vw] max-w-[22rem] shrink-0 snap-start">
              <BlogCard post={p} />
            </li>
          ))}
          <li className="w-4 shrink-0 sm:w-6" aria-hidden />
        </ul>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative h-screen overflow-hidden">
      <div ref={trackRef} className="flex h-full items-center gap-8 pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pr-24 will-change-transform">
        <IntroPanel className="w-[26rem] shrink-0" />
        {posts.map((p) => (
          <div key={p.id} className="w-[26rem] shrink-0">
            <BlogCard post={p} sizes="26rem" className="[transform-origin:center]" />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-eze-dark/10" aria-hidden>
        <div ref={barRef} className="h-full origin-left bg-eze-teal [transform:scaleX(0)]" />
      </div>
    </div>
  );
}
