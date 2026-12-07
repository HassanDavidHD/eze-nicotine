-- =============================================================================
-- EZE Nicotine Pouches — Launch Seed Data
-- Idempotent: uses ON CONFLICT on slug / sku so it can be re-run safely.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Flavors
-- -----------------------------------------------------------------------------
insert into public.flavors
  (name, slug, tagline, description, theme_hex, secondary_hex, is_active, is_coming_soon, sort_order)
values
  (
    'Frozen Mint',
    'frozen-mint',
    'cold, clean-cut and low-key.',
    'A crisp, icy mint with a clean finish. Tobacco-free nicotine pouches that sit discreetly under the lip — no smoke, no spit, no fuss.',
    '#009B95',
    '#007672',
    true,
    false,
    1
  ),
  (
    'Arctic Berry',
    'arctic-berry',
    'coming soon.',
    'Chilled mixed berry with a cool mint undertone. Coming soon.',
    '#3E4C8F',
    '#2B3566',
    false,
    true,
    2
  ),
  (
    'Citrus Chill',
    'citrus-chill',
    'coming soon.',
    'Bright citrus zest over an icy base. Coming soon.',
    '#E3A21A',
    '#B37F12',
    false,
    true,
    3
  )
on conflict (slug) do update set
  name           = excluded.name,
  tagline        = excluded.tagline,
  description    = excluded.description,
  theme_hex      = excluded.theme_hex,
  secondary_hex  = excluded.secondary_hex,
  is_active      = excluded.is_active,
  is_coming_soon = excluded.is_coming_soon,
  sort_order     = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- Product variants (Frozen Mint only at launch)
-- -----------------------------------------------------------------------------
insert into public.product_variants
  (flavor_id, bars_count, strength_label, nicotine_mg, pouches_per_can, price_pkr, compare_at_price_pkr, stock_qty, sku)
values
  (
    (select id from public.flavors where slug = 'frozen-mint'),
    3, 'Smooth', 10, 20, 850, null, 100, 'EZE-FM-3B'
  ),
  (
    (select id from public.flavors where slug = 'frozen-mint'),
    5, 'Intense', 14, 20, 900, null, 100, 'EZE-FM-5B'
  )
on conflict (sku) do update set
  flavor_id            = excluded.flavor_id,
  bars_count           = excluded.bars_count,
  strength_label       = excluded.strength_label,
  nicotine_mg          = excluded.nicotine_mg,
  pouches_per_can      = excluded.pouches_per_can,
  price_pkr            = excluded.price_pkr,
  compare_at_price_pkr = excluded.compare_at_price_pkr;

-- -----------------------------------------------------------------------------
-- Delivery cities
-- Peshawar is live. Others are pre-configured; set is_launched = true to open.
-- -----------------------------------------------------------------------------
insert into public.delivery_cities
  (city_name, slug, province, delivery_eta, cod_fee_pkr, free_delivery_threshold_pkr, popular_areas, seo_title, seo_meta_desc, is_launched, sort_order)
values
  (
    'Peshawar',
    'peshawar',
    'Khyber Pakhtunkhwa',
    'Same-Day Express Delivery in Peshawar',
    150,
    1700,
    array['Hayatabad', 'University Town', 'Saddar', 'Peshawar Cantt', 'Warsak Road', 'DHA Peshawar', 'GT Road'],
    'Buy Nicotine Pouches in Peshawar | EZE Frozen Mint (VELO & ZYN Alternative)',
    'Order eze Frozen Mint nicotine pouches in Peshawar with same-day Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.',
    true,
    1
  ),
  (
    'Islamabad',
    'islamabad',
    'Islamabad Capital Territory',
    '1–2 Day Delivery in Islamabad',
    200,
    2000,
    array['F-6', 'F-7', 'F-10', 'F-11', 'E-11', 'G-9', 'G-10', 'G-11', 'I-8', 'Bahria Town', 'DHA Islamabad'],
    'Buy Nicotine Pouches in Islamabad | EZE Frozen Mint (VELO & ZYN Alternative)',
    'Order eze Frozen Mint nicotine pouches in Islamabad with Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.',
    false,
    2
  ),
  (
    'Lahore',
    'lahore',
    'Punjab',
    '1–2 Day Delivery in Lahore',
    200,
    2000,
    array['DHA Lahore', 'Gulberg', 'Model Town', 'Johar Town', 'Bahria Town', 'Cantt', 'Askari', 'Wapda Town'],
    'Buy Nicotine Pouches in Lahore | EZE Frozen Mint (VELO & ZYN Alternative)',
    'Order eze Frozen Mint nicotine pouches in Lahore with Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.',
    false,
    3
  ),
  (
    'Karachi',
    'karachi',
    'Sindh',
    '2–3 Day Delivery in Karachi',
    250,
    2500,
    array['DHA Karachi', 'Clifton', 'Gulshan-e-Iqbal', 'Bahadurabad', 'PECHS', 'North Nazimabad', 'Gulistan-e-Johar', 'Bahria Town'],
    'Buy Nicotine Pouches in Karachi | EZE Frozen Mint (VELO & ZYN Alternative)',
    'Order eze Frozen Mint nicotine pouches in Karachi with Cash on Delivery. Tobacco-free, 3-bar and 5-bar strengths. A locally available alternative to VELO and ZYN.',
    false,
    4
  )
on conflict (slug) do update set
  city_name                   = excluded.city_name,
  province                    = excluded.province,
  delivery_eta                = excluded.delivery_eta,
  cod_fee_pkr                 = excluded.cod_fee_pkr,
  free_delivery_threshold_pkr = excluded.free_delivery_threshold_pkr,
  popular_areas               = excluded.popular_areas,
  seo_title                   = excluded.seo_title,
  seo_meta_desc               = excluded.seo_meta_desc,
  is_launched                 = excluded.is_launched,
  sort_order                  = excluded.sort_order;
