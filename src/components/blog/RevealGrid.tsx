"use client";

import { motion } from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Staggered fade-up grid for cards rendered on the server. */
export function RevealGrid({ items, className }: { items: React.ReactNode[]; className?: string }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <motion.ul
      className={className}
      initial={reduced ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
    >
      {items.map((node, i) => (
        <motion.li key={i} variants={{ hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}>
          {node}
        </motion.li>
      ))}
    </motion.ul>
  );
}
