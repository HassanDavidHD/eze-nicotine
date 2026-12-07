-- =============================================================================
-- EZE — Content seed. FAQs are DRAFTS (is_published = false): review them in
-- the dashboard and flip is_published to publish. Placeholder posts are
-- editorial copy with no health claims. No testimonials are seeded: reviews
-- come only from real customers via /review.
-- Idempotent (ON CONFLICT on slug; FAQs keyed by question).
-- =============================================================================

-- ---------------------------------------------------------------- FAQ drafts
create unique index if not exists faqs_question_key on public.faqs (question);

insert into public.faqs (question, answer, category, sort_order, is_published) values
  ('Which areas of Peshawar do you deliver to?',
   'We currently deliver across Peshawar, including Hayatabad, University Town, Saddar, Peshawar Cantt, Warsak Road, DHA Peshawar and the GT Road belt. Islamabad, Lahore and Karachi are coming next; you can leave your details on the city pages to be notified.',
   'Orders & Delivery', 1, false),
  ('How long does delivery take?',
   'Orders inside Peshawar placed before the afternoon cut-off are usually delivered the same day. Orders placed later arrive the next day. Our rider will call before arriving.',
   'Orders & Delivery', 2, false),
  ('Is there a delivery fee?',
   'A flat Cash on Delivery fee applies inside Peshawar, and it is waived once your order reaches the free-delivery threshold shown at checkout.',
   'Orders & Delivery', 3, false),
  ('Do I need to be 18 or older to order?',
   'Yes. eze nicotine pouches are for adults aged 18 and over only. Our rider may ask for ID at the door, and we cancel orders where age cannot be confirmed.',
   'Orders & Delivery', 4, false),
  ('What is the difference between 3-Bar and 5-Bar?',
   'The slash bars on the tin show strength. 3-Bar (Medium) is about 10 mg of nicotine per pouch and 5-Bar (Intense) is about 14 mg. If you are new to pouches, most people start with 3-Bar.',
   'Product', 1, false),
  ('How do I use a nicotine pouch?',
   'Place one pouch between your upper lip and gum and leave it there. You may feel a tingling sensation for the first few minutes. Keep it in for up to 30 to 60 minutes, then throw it away in the bin. Do not chew or swallow the pouch.',
   'Product', 2, false),
  ('How should I store my pouches?',
   'Keep the tin closed, dry and at room temperature, away from direct sunlight. Each tin holds 20 slim pouches. Keep tins out of reach of children and pets.',
   'Product', 3, false),
  ('Does eze contain tobacco?',
   'No. eze pouches are tobacco-free. They contain nicotine, plant fibres, flavouring and moisture. Nicotine is an addictive chemical.',
   'Product', 4, false),
  ('How do I pay?',
   'We accept Cash on Delivery. Pay the rider in cash when your order arrives. Please keep the exact amount ready if you can.',
   'Payment', 1, false),
  ('Can I pay by card or bank transfer?',
   'Not yet. Cash on Delivery is the only payment method at launch. Card and bank-transfer options are planned for later.',
   'Payment', 2, false),
  ('Can I cancel or change my order?',
   'Yes, as long as the rider has not been dispatched. Call or WhatsApp us with your order number and we will update it.',
   'Payment', 3, false)
on conflict (question) do update set
  answer       = excluded.answer,
  category     = excluded.category,
  sort_order   = excluded.sort_order;

-- -------------------------------------------------------- Placeholder posts
insert into public.posts (slug, title, excerpt, content, cover_image, category, read_time, published_at, is_published) values
  ('how-to-use-nicotine-pouches',
   'How to use a nicotine pouch: a simple step-by-step',
   'New to pouches? Here is exactly what to do with your first eze Frozen Mint pouch, from opening the tin to throwing it away.',
   E'## Before you start\n\nMake sure your hands are clean and the tin is at room temperature. Each eze tin holds 20 slim pouches.\n\n## Step by step\n\n1. **Open the tin.** Press the small tab on the back of the lid and lift.\n2. **Take one pouch.** Slim pouches sit flat, so one is enough.\n3. **Place it** between your upper lip and gum, slightly to one side.\n4. **Leave it.** A tingling or cooling feeling in the first minutes is normal with Frozen Mint.\n5. **Remove after 30 to 60 minutes** and put the used pouch in the bin, or in the catch lid on top of the tin until you find one.\n\n## Tips\n\n- Do not chew or swallow the pouch.\n- Start with 3-Bar if you are new, and try 5-Bar once you know what you like.\n- Keep the tin closed between pouches so they stay fresh.\n\nNicotine is an addictive chemical. eze is for adults 18+ only.',
   '/blog/how-to-use.svg', 'How-to', 3, now() - interval '12 days', true),
  ('3-bar-vs-5-bar-strength-guide',
   '3-Bar vs 5-Bar: how to pick your eze strength',
   'The slash bars on the tin are our strength system. Here is what 3-Bar Medium and 5-Bar Intense mean, and how to choose.',
   E'## The bar system\n\nEvery eze tin shows seven slanted bars. The filled ones tell you the strength:\n\n| Bars | Name | Nicotine per pouch |\n|---|---|---|\n| `/// ////` | 3-Bar Medium | about 10 mg |\n| `///// //` | 5-Bar Intense | about 14 mg |\n\n## Which one is for me?\n\n**Choose 3-Bar** if this is your first pouch, if you prefer a milder feel, or if you plan to use pouches through the day.\n\n**Choose 5-Bar** if you already use strong pouches and want a more noticeable, longer-lasting hit.\n\n## Can I switch?\n\nYes. Many people keep a tin of each. The flavour, Frozen Mint, is the same in both; only the nicotine level changes.',
   '/blog/strength-guide.svg', 'Guides', 3, now() - interval '10 days', true),
  ('frozen-mint-flavor-guide',
   'Frozen Mint, explained: cold, clean-cut and low-key',
   'What our launch flavour actually tastes like, minute by minute, and why we started with mint.',
   E'## First minute\n\nA sharp, icy cooling across the gum. Frozen Mint is built around peppermint and a strong cooling agent, so the first impression is cold rather than sweet.\n\n## Minutes two to ten\n\nThe cooling settles into a clean, slightly sweet mint. This is where the pouch feels most balanced.\n\n## After ten minutes\n\nThe flavour fades gradually while the pouch keeps working. Most people remove it somewhere between 30 and 60 minutes.\n\n## Why mint first?\n\nMint is the most popular pouch flavour worldwide and the easiest to get right. More flavours are on the way; two are already marked "coming soon" on the shop.',
   '/blog/frozen-mint.svg', 'Flavors', 2, now() - interval '8 days', true),
  ('peshawar-delivery-guide',
   'Delivery in Peshawar: areas, timing and Cash on Delivery',
   'Everything about getting eze to your door in Peshawar: where we deliver, how fast, and how COD works.',
   E'## Where we deliver\n\nHayatabad, University Town, Saddar, Peshawar Cantt, Warsak Road, DHA Peshawar and along GT Road. If your area is not listed, place the order anyway and we will confirm by phone.\n\n## How fast\n\nOrders placed before the afternoon cut-off usually arrive the same day. Later orders arrive the next day. The rider calls before arriving.\n\n## Cash on Delivery\n\nPay the rider in cash when the order arrives. The COD fee is shown at checkout and is waived above the free-delivery threshold.\n\n## Age check\n\neze is for adults 18+. The rider may ask for ID.\n\n## Other cities\n\nIslamabad, Lahore and Karachi are next. Each city page has a notify-me form.',
   '/blog/delivery.svg', 'Delivery', 3, now() - interval '6 days', true),
  ('eze-vs-velo-vs-zyn-specs',
   'eze vs VELO vs ZYN in Pakistan: a spec comparison',
   'A factual side-by-side of pouch size, strengths, pouches per tin and price in Pakistan. No marketing, just specs.',
   E'## What we compared\n\nPouch format, strength options, pouches per tin and typical price in Pakistan. Brand names belong to their owners; eze is not affiliated with VELO or ZYN.\n\n## Format\n\n- **eze:** slim pouches, 20 per tin.\n- **VELO:** slim and mini formats depending on the line.\n- **ZYN:** slim and mini formats.\n\n## Strength\n\neze uses a bar system: 3-Bar is about 10 mg and 5-Bar is about 14 mg per pouch. VELO and ZYN use dots or numbers; check the tin for the mg value and compare that directly to the eze figures above.\n\n## Price and availability\n\neze is delivered in Peshawar with Cash on Delivery at the prices shown in the shop. Imported pouches are usually sold through resellers at varying prices.\n\nSee the full comparison guide for an updated table.',
   '/blog/comparison.svg', 'Comparisons', 4, now() - interval '4 days', true),
  ('how-to-store-nicotine-pouches',
   'How to store nicotine pouches so they stay fresh',
   'Pouches are mostly plant fibre and moisture. A few habits keep them tasting the way they should.',
   E'## Keep the lid closed\n\nThe lid seals in moisture. An open tin dries out within a day or two and the pouches lose their cooling kick.\n\n## Room temperature, out of the sun\n\nHeat and direct sunlight change the flavour. A drawer or bag pocket is ideal. Do not leave tins on a car dashboard.\n\n## Use the catch lid\n\nThe compartment in the top of the lid is for used pouches until you reach a bin.\n\n## Keep away from children and pets\n\nNicotine is an addictive chemical. Store tins out of reach.',
   '/blog/storage.svg', 'How-to', 2, now() - interval '2 days', true)
on conflict (slug) do update set
  title        = excluded.title,
  excerpt      = excluded.excerpt,
  content      = excluded.content,
  cover_image  = excluded.cover_image,
  category     = excluded.category,
  read_time    = excluded.read_time;
