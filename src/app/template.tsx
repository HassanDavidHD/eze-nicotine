"use client";

import { motion } from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/**
 * Route-level page transition: a short fade + rise on every navigation.
 * Motion clears the transform once the animation settles, so sticky/pinned
 * sections inside are unaffected afterwards.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <motion.div
      className="flex min-h-screen flex-col"
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
