import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { AgeGate } from "@/components/compliance/AgeGate";
import { COMPLIANCE } from "@/lib/siteConfig";

/** Runs before first paint: marks <html> so a returning visitor never sees the age gate flash. */
const AGE_GATE_BOOT = `document.documentElement.dataset.ageOk=/(^|; )${COMPLIANCE.cookieName}=1/.test(document.cookie)?"1":"0";`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "eze — Nicotine Pouches in Peshawar, Pakistan",
  description:
    "eze Frozen Mint nicotine pouches. Cold, clean-cut and low-key. Cash on Delivery across Peshawar, Pakistan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: AGE_GATE_BOOT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SmoothScroll />
        {children}
        <AgeGate />
      </body>
    </html>
  );
}
