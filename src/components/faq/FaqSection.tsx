import { getPublishedFaqs } from "@/lib/queries/faqs";
import { WHATSAPP_URL } from "@/lib/content";
import { FaqAccordion } from "./FaqAccordion";

/**
 * FAQ: sticky intro column + tabbed accordion. Server component: fetches
 * published FAQs and emits FAQPage JSON-LD; the accordion is a client island.
 */
export async function FaqSection() {
  const faqs = await getPublishedFaqs();
  if (faqs.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => f.is_published)
      .map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
  };

  return (
    <section id="faq" className="bg-white py-20 sm:py-28" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-eze-teal">FAQ</p>
          <h2 id="faq-title" className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-eze-dark sm:text-5xl">
            Questions? Answered.
          </h2>
          <p className="mt-4 max-w-md text-base text-eze-dark/65">
            Delivery, strengths, how to use a pouch and how Cash on Delivery works. If it is not here, message us.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-eze-teal px-6 text-sm font-bold text-white transition hover:bg-eze-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
            </svg>
            Still have questions? WhatsApp us
          </a>
        </div>

        <FaqAccordion faqs={faqs} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
