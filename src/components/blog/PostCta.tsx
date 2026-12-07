"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Banknote, Zap } from "lucide-react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { LowPolyBackground } from "@/components/ui/LowPolyBackground";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Closing band on every post: try the product, Cash on Delivery. */
export function PostCta() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6" aria-labelledby="post-cta-title">
      <motion.div
        className="relative isolate overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-16"
        initial={reduced ? false : { opacity: 0, y: 32, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <LowPolyBackground className="-z-10" />
        <motion.div
          className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-eze-mint/40 blur-3xl"
          animate={reduced ? undefined : { scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        />
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">Frozen Mint</p>
            <h2 id="post-cta-title" className="mt-3 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to try eze?
            </h2>
            <p className="mt-3 max-w-xl text-white/80">
              Cold, clean-cut and low-key. 20 slim pouches per tin, in 3-Bar or 5-Bar. Delivered across Peshawar, paid in cash at your door.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-white/85">
              <li className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-eze-mint" aria-hidden />Same-day in Peshawar</li>
              <li className="inline-flex items-center gap-2"><Banknote className="h-4 w-4 text-eze-mint" aria-hidden />Cash on Delivery</li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/#shop"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-eze-dark transition hover:bg-eze-mint hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Order Now – Cash on Delivery
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/compare/velo-zyn"
              prefetch={false}
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-7 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Compare with VELO &amp; ZYN
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
