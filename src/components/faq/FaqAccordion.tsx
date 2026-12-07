"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { FAQ_CATEGORIES } from "@/lib/content";
import type { Faq, FaqCategory } from "@/types/database";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const EASE = [0.22, 1, 0.36, 1] as const;

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const categories = FAQ_CATEGORIES.filter((c) => faqs.some((f) => f.category === c));
  const [category, setCategory] = useState<FaqCategory>(categories[0] ?? "Orders & Delivery");
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const visible = faqs.filter((f) => f.category === category).sort((a, b) => a.sort_order - b.sort_order);

  // Items fade up with a stagger when the section enters the viewport.
  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;
      const items = rootRef.current.querySelectorAll<HTMLElement>("[data-faq-item]");
      gsap.set(items, { autoAlpha: 0, y: 24 });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out", overwrite: true }),
      });
    },
    { scope: rootRef, dependencies: [category, reduced] },
  );

  return (
    <div ref={rootRef}>
      {/* Category tabs with a sliding indicator */}
      <div className="flex flex-wrap gap-2 rounded-full bg-eze-dark/[0.04] p-1" role="tablist" aria-label="FAQ categories">
        {categories.map((c) => {
          const active = c === category;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setCategory(c);
                setOpenId(null);
              }}
              className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint ${
                active ? "text-white" : "text-eze-dark/70 hover:text-eze-dark"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="faq-tab-indicator"
                  className="absolute inset-0 rounded-full bg-eze-teal"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="relative">{c}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={category}
          className="mt-6 divide-y divide-eze-dark/10 border-y border-eze-dark/10"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          {visible.map((faq) => {
            const open = openId === faq.id;
            const panelId = `${baseId}-${faq.id}-panel`;
            const buttonId = `${baseId}-${faq.id}-button`;
            return (
              <li key={faq.id} data-faq-item className={`transition-colors ${open ? "bg-eze-teal/[0.05]" : ""}`}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-6 px-3 py-5 text-left font-heading text-base font-bold text-eze-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint sm:px-4 sm:text-lg"
                  >
                    <span>
                      {faq.question}
                      {!faq.is_published && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          Draft
                        </span>
                      )}
                    </span>
                    <motion.span
                      aria-hidden
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-eze-dark/15 text-eze-teal"
                      animate={{ rotate: open ? 45 : 0 }}
                      transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
                    >
                      <Plus className="h-4 w-4" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      key="panel"
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-3 pb-6 text-sm leading-relaxed text-eze-dark/70 sm:px-4 sm:text-base">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </motion.ul>
      </AnimatePresence>
    </div>
  );
}
