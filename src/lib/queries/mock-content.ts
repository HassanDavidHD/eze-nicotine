/**
 * Mock content used when Supabase is not configured. Mirrors
 * `supabase/seed_content.sql`. FAQs are drafts (is_published = false) exactly
 * like the seed; the mock FAQ query surfaces them so the section can be
 * reviewed locally. There are NO mock testimonials: reviews are real only.
 */

import type { Faq, Post, Testimonial } from "@/types/database";

const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();

export const MOCK_FAQS: Faq[] = [
  { id: "f1", category: "Orders & Delivery", sort_order: 1, is_published: false, question: "Which areas of Peshawar do you deliver to?", answer: "We currently deliver across Peshawar, including Hayatabad, University Town, Saddar, Peshawar Cantt, Warsak Road, DHA Peshawar and the GT Road belt. Islamabad, Lahore and Karachi are coming next; you can leave your details on the city pages to be notified." },
  { id: "f2", category: "Orders & Delivery", sort_order: 2, is_published: false, question: "How long does delivery take?", answer: "Orders inside Peshawar placed before the afternoon cut-off are usually delivered the same day. Orders placed later arrive the next day. Our rider will call before arriving." },
  { id: "f3", category: "Orders & Delivery", sort_order: 3, is_published: false, question: "Is there a delivery fee?", answer: "A flat Cash on Delivery fee applies inside Peshawar, and it is waived once your order reaches the free-delivery threshold shown at checkout." },
  { id: "f4", category: "Orders & Delivery", sort_order: 4, is_published: false, question: "Do I need to be 18 or older to order?", answer: "Yes. eze nicotine pouches are for adults aged 18 and over only. Our rider may ask for ID at the door, and we cancel orders where age cannot be confirmed." },
  { id: "f5", category: "Product", sort_order: 1, is_published: false, question: "What is the difference between 3-Bar and 5-Bar?", answer: "The slash bars on the tin show strength. 3-Bar (Medium) is about 10 mg of nicotine per pouch and 5-Bar (Intense) is about 14 mg. If you are new to pouches, most people start with 3-Bar." },
  { id: "f6", category: "Product", sort_order: 2, is_published: false, question: "How do I use a nicotine pouch?", answer: "Place one pouch between your upper lip and gum and leave it there. You may feel a tingling sensation for the first few minutes. Keep it in for up to 30 to 60 minutes, then throw it away in the bin. Do not chew or swallow the pouch." },
  { id: "f7", category: "Product", sort_order: 3, is_published: false, question: "How should I store my pouches?", answer: "Keep the tin closed, dry and at room temperature, away from direct sunlight. Each tin holds 20 slim pouches. Keep tins out of reach of children and pets." },
  { id: "f8", category: "Product", sort_order: 4, is_published: false, question: "Does eze contain tobacco?", answer: "No. eze pouches are tobacco-free. They contain nicotine, plant fibres, flavouring and moisture. Nicotine is an addictive chemical." },
  { id: "f9", category: "Payment", sort_order: 1, is_published: false, question: "How do I pay?", answer: "We accept Cash on Delivery. Pay the rider in cash when your order arrives. Please keep the exact amount ready if you can." },
  { id: "f10", category: "Payment", sort_order: 2, is_published: false, question: "Can I pay by card or bank transfer?", answer: "Not yet. Cash on Delivery is the only payment method at launch. Card and bank-transfer options are planned for later." },
  { id: "f11", category: "Payment", sort_order: 3, is_published: false, question: "Can I cancel or change my order?", answer: "Yes, as long as the rider has not been dispatched. Call or WhatsApp us with your order number and we will update it." },
];

export const MOCK_POSTS: Post[] = [
  {
    id: "p1", slug: "how-to-use-nicotine-pouches", category: "How-to", read_time: 3, published_at: d(12), is_published: true,
    title: "How to use a nicotine pouch: a simple step-by-step",
    excerpt: "New to pouches? Here is exactly what to do with your first eze Frozen Mint pouch, from opening the tin to throwing it away.",
    cover_image: "/blog/how-to-use.svg",
    content: `## Before you start

Make sure your hands are clean and the tin is at room temperature. Each eze tin holds 20 slim pouches.

## Step by step

1. **Open the tin.** Press the small tab on the back of the lid and lift.
2. **Take one pouch.** Slim pouches sit flat, so one is enough.
3. **Place it** between your upper lip and gum, slightly to one side.
4. **Leave it.** A tingling or cooling feeling in the first minutes is normal with Frozen Mint.
5. **Remove after 30 to 60 minutes** and put the used pouch in the bin, or in the catch lid on top of the tin until you find one.

## Tips

- Do not chew or swallow the pouch.
- Start with 3-Bar if you are new, and try 5-Bar once you know what you like.
- Keep the tin closed between pouches so they stay fresh.

Nicotine is an addictive chemical. eze is for adults 18+ only.`,
  },
  {
    id: "p2", slug: "3-bar-vs-5-bar-strength-guide", category: "Guides", read_time: 3, published_at: d(10), is_published: true,
    title: "3-Bar vs 5-Bar: how to pick your eze strength",
    excerpt: "The slash bars on the tin are our strength system. Here is what 3-Bar Medium and 5-Bar Intense mean, and how to choose.",
    cover_image: "/blog/strength-guide.svg",
    content: `## The bar system

Every eze tin shows seven slanted bars. The filled ones tell you the strength:

| Bars | Name | Nicotine per pouch |
|---|---|---|
| \`/// ////\` | 3-Bar Medium | about 10 mg |
| \`///// //\` | 5-Bar Intense | about 14 mg |

## Which one is for me?

**Choose 3-Bar** if this is your first pouch, if you prefer a milder feel, or if you plan to use pouches through the day.

**Choose 5-Bar** if you already use strong pouches and want a more noticeable, longer-lasting hit.

## Can I switch?

Yes. Many people keep a tin of each. The flavour, Frozen Mint, is the same in both; only the nicotine level changes.`,
  },
  {
    id: "p3", slug: "frozen-mint-flavor-guide", category: "Flavors", read_time: 2, published_at: d(8), is_published: true,
    title: "Frozen Mint, explained: cold, clean-cut and low-key",
    excerpt: "What our launch flavour actually tastes like, minute by minute, and why we started with mint.",
    cover_image: "/blog/frozen-mint.svg",
    content: `## First minute

A sharp, icy cooling across the gum. Frozen Mint is built around peppermint and a strong cooling agent, so the first impression is cold rather than sweet.

## Minutes two to ten

The cooling settles into a clean, slightly sweet mint. This is where the pouch feels most balanced.

## After ten minutes

The flavour fades gradually while the pouch keeps working. Most people remove it somewhere between 30 and 60 minutes.

## Why mint first?

Mint is the most popular pouch flavour worldwide and the easiest to get right. More flavours are on the way; two are already marked "coming soon" on the shop.`,
  },
  {
    id: "p4", slug: "peshawar-delivery-guide", category: "Delivery", read_time: 3, published_at: d(6), is_published: true,
    title: "Delivery in Peshawar: areas, timing and Cash on Delivery",
    excerpt: "Everything about getting eze to your door in Peshawar: where we deliver, how fast, and how COD works.",
    cover_image: "/blog/delivery.svg",
    content: `## Where we deliver

Hayatabad, University Town, Saddar, Peshawar Cantt, Warsak Road, DHA Peshawar and along GT Road. If your area is not listed, place the order anyway and we will confirm by phone.

## How fast

Orders placed before the afternoon cut-off usually arrive the same day. Later orders arrive the next day. The rider calls before arriving.

## Cash on Delivery

Pay the rider in cash when the order arrives. The COD fee is shown at checkout and is waived above the free-delivery threshold.

## Age check

eze is for adults 18+. The rider may ask for ID.

## Other cities

Islamabad, Lahore and Karachi are next. Each city page has a notify-me form.`,
  },
  {
    id: "p5", slug: "eze-vs-velo-vs-zyn-specs", category: "Comparisons", read_time: 4, published_at: d(4), is_published: true,
    title: "eze vs VELO vs ZYN in Pakistan: a spec comparison",
    excerpt: "A factual side-by-side of pouch size, strengths, pouches per tin and price in Pakistan. No marketing, just specs.",
    cover_image: "/blog/comparison.svg",
    content: `## What we compared

Pouch format, strength options, pouches per tin and typical price in Pakistan. Brand names belong to their owners; eze is not affiliated with VELO or ZYN.

## Format

- **eze:** slim pouches, 20 per tin.
- **VELO:** slim and mini formats depending on the line.
- **ZYN:** slim and mini formats.

## Strength

eze uses a bar system: 3-Bar is about 10 mg and 5-Bar is about 14 mg per pouch. VELO and ZYN use dots or numbers; check the tin for the mg value and compare that directly to the eze figures above.

## Price and availability

eze is delivered in Peshawar with Cash on Delivery at the prices shown in the shop. Imported pouches are usually sold through resellers at varying prices.

See the full comparison guide for an updated table.`,
  },
  {
    id: "p6", slug: "how-to-store-nicotine-pouches", category: "How-to", read_time: 2, published_at: d(2), is_published: true,
    title: "How to store nicotine pouches so they stay fresh",
    excerpt: "Pouches are mostly plant fibre and moisture. A few habits keep them tasting the way they should.",
    cover_image: "/blog/storage.svg",
    content: `## Keep the lid closed

The lid seals in moisture. An open tin dries out within a day or two and the pouches lose their cooling kick.

## Room temperature, out of the sun

Heat and direct sunlight change the flavour. A drawer or bag pocket is ideal. Do not leave tins on a car dashboard.

## Use the catch lid

The compartment in the top of the lid is for used pouches until you reach a bin.

## Keep away from children and pets

Nicotine is an addictive chemical. Store tins out of reach.`,
  },
];

/**
 * DEVELOPMENT PLACEHOLDERS ONLY. Shown while Supabase is not configured so the
 * reviews section can be designed and tested. Never returned once
 * NEXT_PUBLIC_SUPABASE_URL is set: production reads approved rows only.
 * Names supplied by the project owner for the preview.
 */
export const MOCK_TESTIMONIALS: Testimonial[] = [
  { id: "t1", name: "Muhammad Tanveer", area: "Hayatabad", rating: 5, order_id: "preview-1", is_approved: true, created_at: d(2),
    quote: "Ordered in the afternoon and the rider was at my door before evening. Frozen Mint is exactly what it says: cold and clean. 3-Bar is my everyday one." },
  { id: "t2", name: "Danyal Ahmad", area: "University Town", rating: 5, order_id: null, is_approved: true, created_at: d(3),
    quote: "Tried a few brands from the market before this. eze pouches are slimmer and sit better under the lip, and the tin feels premium." },
  { id: "t3", name: "Zeeshan", area: "Saddar", rating: 5, order_id: "preview-3", is_approved: true, created_at: d(4),
    quote: "Cash on Delivery made it easy. Paid the rider, no cards, no fuss. 5-Bar is strong, so start with 3-Bar if you are new." },
  { id: "t4", name: "Khursheed Alam", area: "DHA Peshawar", rating: 4.5, order_id: null, is_approved: true, created_at: d(5),
    quote: "Good mint flavour that lasts most of the pouch. Would love a second flavour, which they say is coming soon." },
  { id: "t5", name: "Muhammad Ali", area: "Warsak Road", rating: 5, order_id: "preview-5", is_approved: true, created_at: d(6),
    quote: "Delivery was next morning as promised and the packaging was discreet. The catch lid on top of the tin is a nice touch." },
  { id: "t6", name: "Kamal Afridi", area: "Peshawar Cantt", rating: 5, order_id: null, is_approved: true, created_at: d(8),
    quote: "Clean, cold and no mess. I keep one tin in the car and one at the office. Ordering again." },
  { id: "t7", name: "Ijaz Ali", area: "Gulbahar", rating: 5, order_id: "preview-7", is_approved: true, created_at: d(9),
    quote: "The rider called before arriving, which I appreciated. Frozen Mint 5-Bar has a proper kick and the cooling lasts." },
];
