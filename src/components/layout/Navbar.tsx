import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { CartButton } from "@/components/cart/CartButton";
import { EzeWordmark } from "@/components/ui/EzeWordmark";
import { BRAND_LOGO_PATH } from "@/lib/brand/wordmark";

/** Use the brand SVG file when the designer drops one into /public/brand. */
const HAS_BRAND_FILE = existsSync(path.join(process.cwd(), "public", BRAND_LOGO_PATH));

// `prefetch: false` on routes that are not built yet, so the homepage never
// fires 404 prefetch requests. Flip to true once each page exists.
const NAV_LINKS = [
  { href: "/#shop", label: "Shop", prefetch: true },
  { href: "/compare/velo-zyn", label: "EZE vs VELO & ZYN", prefetch: false },
  { href: "/nicotine-pouches/peshawar", label: "Peshawar Delivery", prefetch: false },
  { href: "/blog", label: "Journal", prefetch: true },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-eze-dark/5 bg-white/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Main">
        <Link href="/" className="flex items-end gap-0.5 text-eze-teal" aria-label="eze home">
          <EzeWordmark height={26} useBrandFile={HAS_BRAND_FILE} />
          <span className="mb-[1px] h-[7px] w-[7px] rounded-full bg-eze-mint" aria-hidden />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                prefetch={l.prefetch}
                className="text-sm font-medium text-eze-dark/80 transition hover:text-eze-teal"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <CartButton />
      </nav>
    </header>
  );
}
