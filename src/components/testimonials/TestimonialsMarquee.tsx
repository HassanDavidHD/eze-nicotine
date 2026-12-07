"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Testimonial } from "@/types/database";
import { TestimonialCard } from "./TestimonialCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PX_PER_SECOND = 55;
const MAX_SCROLL_BOOST = 2.5;

/**
 * Two infinite rows moving in opposite directions, driven by GSAP transforms.
 * Hover eases the row to a stop (timeScale → 0) and resumes on leave.
 * Fast page scrolling briefly speeds both rows up.
 * Under prefers-reduced-motion this renders a static grid instead.
 */
export function TestimonialsMarquee({ reviews }: { reviews: Testimonial[] }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const rootRef = useRef<HTMLDivElement>(null);

  const half = Math.ceil(reviews.length / 2);
  const rows = [reviews.slice(0, half), reviews.slice(half)].filter((r) => r.length > 0);

  useGSAP(
    () => {
      if (reduced || !rootRef.current) return;
      const tracks = rootRef.current.querySelectorAll<HTMLElement>("[data-marquee-track]");
      const speed = { hover: 1, boost: 0 };
      const tweens: gsap.core.Tween[] = [];

      tracks.forEach((track, i) => {
        const reverse = track.dataset.direction === "right";
        const distance = track.scrollWidth / 2; // content is rendered twice
        const duration = Math.max(10, distance / PX_PER_SECOND);
        const tween = gsap.fromTo(
          track,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration, ease: "none", repeat: -1 },
        );
        tween.progress(i * 0.37); // de-sync the rows
        tweens.push(tween);

        const row = track.parentElement!;
        const slow = () => gsap.to(speed, { hover: 0, duration: 0.6, ease: "power2.out", overwrite: "auto" });
        const resume = () => gsap.to(speed, { hover: 1, duration: 0.9, ease: "power2.inOut", overwrite: "auto" });
        row.addEventListener("pointerenter", slow);
        row.addEventListener("pointerleave", resume);
        row.addEventListener("focusin", slow);
        row.addEventListener("focusout", resume);
      });

      // Scroll velocity → short speed-up that decays each frame.
      const st = ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = Math.min(Math.abs(self.getVelocity()) / 1400, MAX_SCROLL_BOOST);
          if (v > speed.boost) speed.boost = v;
        },
      });

      const tick = () => {
        speed.boost += (0 - speed.boost) * 0.06;
        const scale = speed.hover * (1 + speed.boost);
        for (const t of tweens) t.timeScale(scale);
      };
      gsap.ticker.add(tick);

      // Pause offscreen to save work.
      const vis = ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.play() : t.pause())),
      });

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
        vis.kill();
        tweens.forEach((t) => t.kill());
      };
    },
    { scope: rootRef, dependencies: [reduced, reviews.length] },
  );

  if (reduced) {
    return (
      <ul className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.id}>
            <TestimonialCard review={r} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div ref={rootRef} className="space-y-5">
      {rows.map((row, i) => (
        <div
          key={i}
          className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        >
          <ul
            data-marquee-track
            data-direction={i % 2 === 0 ? "left" : "right"}
            className="flex w-max gap-5 pr-5 will-change-transform"
          >
            {/* Two identical halves (xPercent -50 loop); each half repeats short rows so it is wider than the viewport. */}
            {Array.from({ length: 2 * Math.max(1, Math.ceil(5 / row.length)) }, (_, copy) =>
              row.map((r) => (
                <li key={`${copy}-${r.id}`} className="w-[20rem] shrink-0 sm:w-[22rem]" aria-hidden={copy > 0 || undefined}>
                  <TestimonialCard review={r} />
                </li>
              )),
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
