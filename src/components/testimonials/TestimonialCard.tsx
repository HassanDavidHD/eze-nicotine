"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { BadgeCheck, Star } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Testimonial } from "@/types/database";

export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  const r = Math.max(0, Math.min(5, Math.round(rating * 2) / 2));
  return (
    <div className={`flex items-center gap-0.5 ${className}`} role="img" aria-label={`${r} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, r - i)); // 1 full, 0.5 half, 0 empty
        return (
          <span key={i} className="relative h-4 w-4" aria-hidden>
            <Star className="absolute inset-0 h-4 w-4 fill-eze-dark/10 text-eze-dark/10" strokeWidth={1.5} />
            {fill > 0 && (
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" strokeWidth={1.5} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

/** Display name: at most the first two words (so "Muhammad Tanveer" and "Muhammad Ali" stay distinct). */
export function displayName(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (!words.length) return "Customer";
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

/**
 * Review card with a subtle pointer tilt and lift on hover.
 * Static (no tilt) under prefers-reduced-motion or on touch devices.
 */
export function TestimonialCard({ review, className = "" }: { review: Testimonial; className?: string }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const ref = useRef<HTMLElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 220, damping: 22 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 220, damping: 22 });
  const interactive = canHover && !reduced;

  return (
    <motion.article
      ref={ref}
      className={`group relative flex h-full flex-col rounded-3xl border border-eze-dark/10 bg-white p-6 shadow-[0_1px_0_rgba(6,40,39,0.04)] ${className}`}
      style={interactive ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      whileHover={interactive ? { y: -6, boxShadow: "0 24px 48px -24px rgba(6,40,39,0.28)" } : undefined}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      onPointerMove={(e) => {
        if (!interactive || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <Stars rating={review.rating} />
        {review.order_id && (
          <span className="inline-flex items-center gap-1 rounded-full bg-eze-teal/10 px-2.5 py-1 text-[11px] font-semibold text-eze-emerald">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            Verified order
          </span>
        )}
      </div>
      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-eze-dark/85">
        <p>&ldquo;{review.quote}&rdquo;</p>
      </blockquote>
      <footer className="mt-5 flex items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-eze-teal/15 font-heading text-sm font-extrabold text-eze-emerald"
          aria-hidden
        >
          {displayName(review.name)[0]}
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-eze-dark">{displayName(review.name)}</p>
          <p className="truncate text-eze-dark/55">{review.area}</p>
        </div>
      </footer>
    </motion.article>
  );
}
