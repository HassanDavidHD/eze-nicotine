import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LowPolyBackground } from "@/components/ui/LowPolyBackground";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden text-white">
      <LowPolyBackground />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-10 pt-20 text-center sm:px-6 sm:pt-28">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur">
          Frozen Mint • Now in Peshawar
        </span>
        <h1 className="font-heading text-6xl font-extrabold lowercase leading-[0.9] tracking-tighter sm:text-8xl lg:text-9xl">
          just landed.
        </h1>
        <p className="mt-6 max-w-2xl font-heading text-xl font-medium lowercase text-white/90 sm:text-2xl">
          nicotine pouches. <span className="text-eze-mint">cold, clean-cut and low-key.</span>
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/#shop"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-eze-dark transition hover:bg-eze-mint"
          >
            Shop Frozen Mint
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <span className="text-sm text-white/75">Cash on Delivery • PKR pricing • 18+ only</span>
        </div>
        <p className="mt-14 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
          scroll to open the tin
        </p>
      </div>
    </section>
  );
}
