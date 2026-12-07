import { Suspense } from "react";
import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { PouchHero } from "@/components/hero/PouchHero";
import { BenefitsMarquee } from "@/components/home/BenefitsMarquee";
import { FlavorShelf } from "@/components/home/FlavorShelf";
import { getCatalogData } from "@/lib/data/catalog";
import { toHeroProduct } from "@/lib/data/hero";

export const metadata: Metadata = {
  title: "Nicotine Pouches in Peshawar | eze Frozen Mint — Cash on Delivery",
  description:
    "eze Frozen Mint nicotine pouches, now in Peshawar. Tobacco-free, 20 slim pouches per tin, 3-Bar (10mg) or 5-Bar (14mg). Same-day express delivery with Cash on Delivery.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const { flavors, cities } = await getCatalogData();
  const primary = flavors.filter((f) => f.is_active).sort((a, b) => a.sort_order - b.sort_order)[0];
  const peshawar = cities.find((c) => c.slug === "peshawar");

  const productJsonLd = primary
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: `eze ${primary.name} Nicotine Pouches`,
        description: primary.description ?? primary.tagline ?? undefined,
        brand: { "@type": "Brand", name: "eze" },
        offers: primary.variants.map((v) => ({
          "@type": "Offer",
          sku: v.sku,
          name: `${v.bars_count} Bars (${v.strength_label}, ${Number(v.nicotine_mg)}mg)`,
          price: v.price_pkr,
          priceCurrency: "PKR",
          availability:
            v.stock_qty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          areaServed: peshawar?.city_name ?? "Peshawar",
        })),
      }
    : null;

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        {primary && <PouchHero product={toHeroProduct(primary)} deliveryEta={peshawar?.delivery_eta} />}
        <BenefitsMarquee />
        <Suspense fallback={<FlavorShelfSkeleton />}>
          <FlavorShelf />
        </Suspense>
      </main>
      <footer className="border-t border-eze-dark/10 bg-white py-8 text-center text-xs text-eze-dark/60">
        <p>
          <span className="font-heading text-base font-extrabold lowercase text-eze-teal">eze</span> · nicotine pouches ·
          Peshawar, Pakistan · 18+ only. This product contains nicotine. Nicotine is an addictive chemical.
        </p>
      </footer>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
    </>
  );
}

function FlavorShelfSkeleton() {
  return (
    <section className="bg-white py-20 sm:py-28" aria-hidden>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="h-4 w-20 rounded bg-eze-dark/10" />
        <div className="mt-3 h-12 w-72 rounded bg-eze-dark/10" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-[22rem] rounded-3xl bg-eze-dark/5" />
          ))}
        </div>
      </div>
    </section>
  );
}
