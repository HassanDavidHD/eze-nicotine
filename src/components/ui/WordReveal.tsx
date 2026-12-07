"use client";

import { motion, type Variants } from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const EASE = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const word: Variants = {
  hidden: { y: "110%", opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: EASE } },
};

/**
 * Word-by-word heading reveal (fade + rise) when scrolled into view.
 * The heading itself is observed (the clipped words would never intersect),
 * and variants propagate to each word. Plain text under reduced motion.
 */
export function WordReveal({
  text,
  as = "h2",
  className,
  id,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
}) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const words = text.split(" ");
  const Tag = motion[as];

  if (reduced) {
    const Plain = as;
    return (
      <Plain id={id} className={className}>
        {text}
      </Plain>
    );
  }

  return (
    <Tag
      id={id}
      className={className}
      aria-label={text}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
    >
      {words.map((w, i) => (
        <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span className="inline-block" variants={word}>
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
