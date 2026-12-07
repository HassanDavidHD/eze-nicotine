"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Star } from "lucide-react";
import { submitReview, type SubmitReviewResult } from "@/app/actions/reviews";

const LABELS = ["", "Not for me", "Okay", "Good", "Really good", "Excellent"];

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-eze-dark">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-eze-dark/15 bg-white px-4 py-3 text-sm text-eze-dark placeholder:text-eze-dark/35 focus:border-eze-teal focus:outline-none focus:ring-2 focus:ring-eze-mint/40";

export function ReviewForm() {
  const [state, action, pending] = useActionState<SubmitReviewResult | null, FormData>(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const errors = state && !state.ok ? state.errors : {};
  const shown = hover || rating;

  if (state?.ok) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-eze-teal/30 bg-eze-teal/5 p-8 text-center"
        role="status"
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-eze-teal" aria-hidden />
        <h2 className="mt-4 font-heading text-2xl font-extrabold text-eze-dark">Thanks{state.name ? `, ${state.name.split(" ")[0]}` : ""}!</h2>
        <p className="mt-2 text-eze-dark/65">
          Your review is in the queue. We read every one before it goes live, so it may take a day or two to appear.
        </p>
        {!state.persisted && (
          <p className="mt-3 text-xs text-amber-700">Preview mode: the database is not connected, so this review was not stored.</p>
        )}
        <Link href="/#reviews" className="mt-6 inline-flex h-11 items-center rounded-full bg-eze-teal px-6 text-sm font-bold text-white hover:bg-eze-emerald">
          Back to reviews
        </Link>
      </motion.div>
    );
  }

  return (
    <form action={action} className="space-y-6" noValidate>
      {/* Honeypot, hidden from people. */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" name="name" error={errors.name}>
          <input id="name" name="name" required autoComplete="given-name" placeholder="As you want it shown, e.g. Danyal Ahmad" className={inputClass} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
        </Field>
        <Field label="Area" name="area" error={errors.area}>
          <input id="area" name="area" required placeholder="e.g. Hayatabad" className={inputClass} aria-invalid={!!errors.area} aria-describedby={errors.area ? "area-error" : undefined} />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-eze-dark">Rating</legend>
        <input type="hidden" name="rating" value={rating || ""} />
        <div className="mt-2 flex items-center gap-3">
          <div className="flex gap-1" role="radiogroup" aria-label="Star rating" onPointerLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onClick={() => setRating(n)}
                onPointerEnter={() => setHover(n)}
                onFocus={() => setHover(n)}
                onBlur={() => setHover(0)}
                className="rounded-md p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
              >
                <motion.span className="block" whileTap={{ scale: 0.85 }} animate={{ scale: n <= shown ? 1.1 : 1 }}>
                  <Star className={`h-8 w-8 transition-colors ${n <= shown ? "fill-amber-400 text-amber-400" : "fill-eze-dark/10 text-eze-dark/15"}`} strokeWidth={1.5} aria-hidden />
                </motion.span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.span key={shown} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-sm text-eze-dark/60">
              {LABELS[shown]}
            </motion.span>
          </AnimatePresence>
        </div>
        {errors.rating && <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">{errors.rating}</p>}
      </fieldset>

      <Field label="Your review" name="quote" error={errors.quote}>
        <textarea id="quote" name="quote" required minLength={10} maxLength={400} rows={4} placeholder="Flavour, strength, delivery, anything a new customer should know." className={inputClass} aria-invalid={!!errors.quote} aria-describedby={errors.quote ? "quote-error" : undefined} />
      </Field>

      <Field label="Order number (optional)" name="orderNumber" error={errors.orderNumber}>
        <input id="orderNumber" name="orderNumber" placeholder="EZE-AB12" className={`${inputClass} uppercase`} autoCapitalize="characters" aria-invalid={!!errors.orderNumber} aria-describedby={errors.orderNumber ? "orderNumber-error" : undefined} />
        <p className="mt-1.5 text-xs text-eze-dark/50">Adds a &ldquo;Verified order&rdquo; badge to your review.</p>
      </Field>

      {state && !state.ok && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#0F2A2A] px-8 text-sm font-bold text-white transition hover:bg-eze-emerald disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Sending…" : "Submit review"}
      </button>
      <p className="text-xs text-eze-dark/50">Reviews are checked by a person before publishing. We never edit what you wrote.</p>
    </form>
  );
}
