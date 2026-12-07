import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";
import { getApprovedTestimonials } from "@/lib/queries/testimonials";
import { MARQUEE_MIN_REVIEWS } from "@/lib/content";
import { WordReveal } from "@/components/ui/WordReveal";
import { TestimonialCard } from "./TestimonialCard";
import { TestimonialsMarquee } from "./TestimonialsMarquee";

/**
 * "What Peshawar is saying". Only real, approved reviews from Supabase are
 * shown. ≥6 reviews → dual-row marquee; 1–5 → static row; 0 → invitation card.
 */
export async function TestimonialsSection() {
  const reviews = await getApprovedTestimonials();
  const count = reviews.length;

  return (
    <section id="reviews" className="scroll-mt-20 overflow-hidden bg-[#F4FAF9] py-20 sm:py-28" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">Reviews</p>
            <WordReveal
              id="reviews-title"
              text="What Peshawar is saying"
              className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-eze-dark sm:text-5xl"
            />
          </div>
          <Link
            href="/review"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-eze-dark/15 bg-white px-5 text-sm font-semibold text-eze-dark transition hover:border-eze-teal hover:text-eze-teal sm:self-auto"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden />
            Write a review
          </Link>
        </div>
      </div>

      <div className="mt-12">
        {count >= MARQUEE_MIN_REVIEWS ? (
          <TestimonialsMarquee reviews={reviews} />
        ) : count > 0 ? (
          <ul className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id}>
                <TestimonialCard review={r} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl border border-dashed border-eze-teal/40 bg-white p-8 sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-eze-mint/15 blur-3xl" aria-hidden />
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">No reviews yet</p>
              <h3 className="mt-3 font-heading text-2xl font-extrabold text-eze-dark sm:text-3xl">Be the first to review</h3>
              <p className="mt-3 max-w-lg text-eze-dark/65">
                We only publish real reviews from customers. Tried eze Frozen Mint? Tell Peshawar what you think in a
                couple of lines.
              </p>
              <Link
                href="/review"
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-eze-teal px-6 text-sm font-bold text-white transition hover:bg-eze-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden />
                Leave a review
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
