"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Fades each block of the article up as it scrolls into view. */
export function ArticleReveal({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (reduced || !ref.current) return;
      const blocks = Array.from(ref.current.children) as HTMLElement[];
      gsap.set(blocks, { autoAlpha: 0, y: 22 });
      ScrollTrigger.batch(blocks, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.07, ease: "power2.out", overwrite: true }),
      });
      // Anything already above the fold on load shows immediately.
      ScrollTrigger.refresh();
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <div id={id} ref={ref} className={className}>
      {children}
    </div>
  );
}
