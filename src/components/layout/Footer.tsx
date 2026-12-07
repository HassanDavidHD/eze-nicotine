import Link from "next/link";
import { EzeWordmark } from "@/components/ui/EzeWordmark";
import { COMPLIANCE } from "@/lib/siteConfig";

export function Footer() {
  return (
    <footer className="border-t border-eze-dark/10 bg-white py-10 text-eze-dark/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 text-center text-xs sm:px-6 md:flex-row md:justify-between md:text-left">
        <div className="flex items-center gap-2 text-eze-teal">
          <EzeWordmark height={20} />
          <span className="text-eze-dark/60">· nicotine pouches · Peshawar, Pakistan</span>
        </div>
        <nav className="flex flex-wrap justify-center gap-4 font-medium" aria-label="Footer">
          <Link href="/blog" className="hover:text-eze-teal">Journal</Link>
          <Link href="/review" className="hover:text-eze-teal">Leave a review</Link>
          <Link href="/compare/velo-zyn" prefetch={false} className="hover:text-eze-teal">EZE vs VELO &amp; ZYN</Link>
          <Link href="/nicotine-pouches/peshawar" prefetch={false} className="hover:text-eze-teal">Peshawar delivery</Link>
        </nav>
        <p className="max-w-xs">
          {COMPLIANCE.minimumAge}+ only. {COMPLIANCE.healthWarning}
        </p>
      </div>
    </footer>
  );
}
