import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ReviewForm } from "@/components/testimonials/ReviewForm";

export const metadata: Metadata = {
  title: "Leave a review | eze nicotine pouches",
  description: "Tried eze Frozen Mint in Peshawar? Share your honest review. Every review is read before it is published.",
  alternates: { canonical: "/review" },
  robots: { index: false },
};

export default function ReviewPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F4FAF9]">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">Reviews</p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-eze-dark sm:text-5xl">Tell Peshawar what you think.</h1>
          <p className="mt-4 text-eze-dark/65">
            Honest words only. We publish real customer reviews after a quick check, and your name and area are all
            that appear on the site.
          </p>
          <div className="mt-10 rounded-3xl border border-eze-dark/10 bg-white p-6 sm:p-8">
            <ReviewForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
