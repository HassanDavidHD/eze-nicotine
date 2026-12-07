# EZE Nicotine Pouches — Project Rules

E-commerce storefront for **eze** nicotine pouches. Launching in Peshawar, Pakistan; expanding nationwide.
Stack: Next.js (App Router, TypeScript), Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`, no `tailwind.config`), Supabase, GSAP + Framer Motion, Zustand, lucide-react.

## Brand & Visual Identity
- Brand name is `eze` — **always lowercase** in display headings.
- Primary launch flavor: **Frozen Mint** — "cold, clean-cut and low-key."
- **Strength system: 7 slanted slash bars total.** Filled bars indicate strength:
  - `/// ////` → 3-Bar **Medium** (~10 mg) — 3 filled, 4 unfilled
  - `///// //` → 5-Bar **Intense** (~14 mg) — 5 filled, 2 unfilled
  - **Never** use circles or dots for strength. Always render custom SVG slanted bars.
- Color palette (tokens defined in `src/app/globals.css`):
  | Token | Name | Hex |
  |---|---|---|
  | `eze-teal` | Primary Teal | `#009B95` |
  | `eze-emerald` | Deep Emerald | `#007672` |
  | `eze-mint` | Ice Mint Highlight | `#18B8B2` |
  | `eze-white` | Crisp White | `#FFFFFF` |
  | `eze-dark` | Dark Ink | `#062827` |
- Background textures: subtle low-poly geometric triangles inspired by the EZE Frozen Mint tin.
- Fonts: `Plus Jakarta Sans` for headings (`--font-heading` / `font-heading`), `Inter` for body (`--font-sans`). Both loaded via `next/font/google` in `src/app/layout.tsx`.

## Product & Catalog
- Database and UI must support **multiple flavors**, but only **Frozen Mint** is active today.
- Flavor selector always renders **2 locked/frosted "Coming Soon" placeholders**. Future flavors are enabled by flipping a flag in Supabase — **no code changes** required.
- Currency: **PKR**. Primary payment: **Cash on Delivery (COD)**.

## SEO Architecture
- Primary keyword: **Nicotine pouches**.
- Local city targeting starts with **Peshawar**. Structure city pages/data so Islamabad, Lahore and Karachi can be added by adding a config entry, not new code.
- Competitor comparison ladder: ethical, factual comparison guides and strength-mapping tables for EZE (3-Bar / 5-Bar) vs. VELO and ZYN in Pakistan. Use competitor names nominatively only; never imply affiliation or infringe trademarks.

## Code Standards
- **Server Components by default.** Add `'use client'` only for: GSAP / Framer Motion animations, the cart drawer, and interactive selectors (flavor/strength).
- Read `node_modules/next/dist/docs/` before using a Next.js API — this version may differ from training data (see `AGENTS.md`).
- `npm run build` and `npx tsc --noEmit` must pass with **zero errors** after every major feature.
- Env vars: copy `.env.local.example` → `.env.local`. Never commit `.env.local`.
