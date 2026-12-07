import { Lock, Snowflake, Sparkles } from "lucide-react";
import { getCatalogData } from "@/lib/data/catalog";
import { FlavorCardActions } from "@/components/home/FlavorCardActions";
import type { FlavorWithVariants } from "@/types/database";

const LOCKED_SLOTS = 2;

/** Generic placeholder used when Supabase has fewer than 2 coming-soon rows. */
const FALLBACK_SLOT: FlavorWithVariants = {
  id: "placeholder",
  name: "New flavor",
  slug: "coming-soon",
  tagline: "coming soon.",
  description: null,
  theme_hex: "#009B95",
  secondary_hex: "#007672",
  is_active: false,
  is_coming_soon: true,
  sort_order: 99,
  created_at: "",
  variants: [],
};

export async function FlavorShelf() {
  const { flavors } = await getCatalogData();

  const active = flavors.filter((f) => f.is_active).sort((a, b) => a.sort_order - b.sort_order);
  const comingSoon = flavors
    .filter((f) => !f.is_active && f.is_coming_soon)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, LOCKED_SLOTS);
  while (comingSoon.length < LOCKED_SLOTS) {
    comingSoon.push({ ...FALLBACK_SLOT, id: `placeholder-${comingSoon.length}` });
  }

  return (
    <section id="shop" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-eze-teal">Flavors</p>
          <h2 className="mt-2 font-heading text-4xl font-extrabold lowercase tracking-tight text-eze-dark sm:text-5xl">
            pick your flavor.
          </h2>
          <p className="mt-3 text-eze-dark/65">
            One launch flavor, two on the way. Every tin is tobacco-free with 20 slim pouches, in 3-Bar or
            5-Bar strength.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {active.map((f) => (
            <ActiveFlavorCard key={f.id} flavor={f} />
          ))}
          {comingSoon.map((f, i) => (
            <ComingSoonCard key={f.id} flavor={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ActiveFlavorCard({ flavor }: { flavor: FlavorWithVariants }) {
  return (
    <article
      className="relative flex flex-col overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-eze-dark/15"
      style={{
        background: `linear-gradient(160deg, ${flavor.theme_hex} 0%, ${flavor.secondary_hex} 100%)`,
      }}
    >
      <div className="flex items-start justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
          <Snowflake className="h-3 w-3" aria-hidden />
          Available now
        </span>
        <span className="font-heading text-2xl font-extrabold lowercase tracking-tighter">eze</span>
      </div>

      <h3 className="mt-8 font-heading text-3xl font-extrabold lowercase tracking-tight">{flavor.name.toLowerCase()}</h3>
      {flavor.tagline && <p className="mt-1 text-white/85">{flavor.tagline}</p>}
      {flavor.description && <p className="mt-3 text-sm text-white/70">{flavor.description}</p>}

      <div className="mt-auto">
        <FlavorCardActions flavor={{ name: flavor.name, slug: flavor.slug }} variants={flavor.variants} />
      </div>
    </article>
  );
}

function ComingSoonCard({ flavor, index }: { flavor: FlavorWithVariants; index: number }) {
  return (
    <article
      aria-label={`${flavor.name} — coming soon`}
      className="relative flex min-h-[22rem] flex-col overflow-hidden rounded-3xl border border-eze-dark/10 p-6 text-eze-dark"
      style={{
        background: `linear-gradient(160deg, ${flavor.theme_hex}22 0%, ${flavor.secondary_hex}33 100%)`,
      }}
    >
      {/* Frost layer */}
      <div className="frosted pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative flex items-start justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-eze-dark/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
          <Lock className="h-3 w-3" aria-hidden />
          Coming soon
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-eze-teal">
          <Sparkles className="h-3 w-3" aria-hidden />
          Drop #{index + 2}
        </span>
      </div>

      <div className="relative mt-8">
        <h3 className="font-heading text-3xl font-extrabold lowercase tracking-tight text-eze-dark/70 blur-[1.5px]">
          {flavor.name.toLowerCase()}
        </h3>
        <p className="mt-1 text-eze-dark/50">{flavor.tagline ?? "coming soon."}</p>
      </div>

      <div className="relative mt-auto rounded-2xl border border-dashed border-eze-dark/20 p-4 text-sm text-eze-dark/60">
        This slot unlocks the moment the flavor goes live. Same 20-pouch tin, same 3-Bar / 5-Bar system.
      </div>
    </article>
  );
}

export default FlavorShelf;
