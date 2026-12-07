"use client";

import { motion, useReducedMotion } from "motion/react";

const ITEMS = ["TOBACCO-FREE", "20 POUCHES", "PESHAWAR EXPRESS", "3-BAR & 5-BAR STRENGTHS"];

export function BenefitsMarquee() {
  const reduce = useReducedMotion();
  const row = [...ITEMS, ...ITEMS];

  return (
    <div className="overflow-hidden border-y border-eze-dark/10 bg-eze-mint/10 py-4" aria-label="Key benefits">
      <motion.div
        className="flex w-max gap-10 whitespace-nowrap font-heading text-sm font-bold tracking-[0.25em] text-eze-dark"
        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        {[...row, ...row].map((item, i) => (
          <span key={i} className="flex items-center gap-10">
            {item}
            <span className="text-eze-teal" aria-hidden>
              •
            </span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
