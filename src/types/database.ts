/**
 * TypeScript mirrors of the tables defined in `supabase/schema.sql`.
 * Keep these in sync with the SQL — they are hand-written, not generated.
 */

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/** EZE strength system: 3 filled bars (~10 mg) or 5 filled bars (~14 mg) of 7. */
export type BarsCount = 3 | 5;

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "COD";

// ---------------------------------------------------------------------------
// Table rows
// ---------------------------------------------------------------------------

export interface Flavor {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  theme_hex: string;
  secondary_hex: string;
  is_active: boolean;
  is_coming_soon: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  flavor_id: string;
  bars_count: BarsCount;
  strength_label: string;
  nicotine_mg: number;
  pouches_per_can: number;
  price_pkr: number;
  compare_at_price_pkr: number | null;
  stock_qty: number;
  sku: string;
}

export interface DeliveryCity {
  id: string;
  city_name: string;
  slug: string;
  province: string | null;
  delivery_eta: string;
  cod_fee_pkr: number;
  free_delivery_threshold_pkr: number;
  popular_areas: string[] | null;
  seo_title: string;
  seo_meta_desc: string;
  is_launched: boolean;
  sort_order: number;
}

/** Snapshot of one cart line stored inside `orders.items` (jsonb). */
export interface OrderItem {
  variant_id: string;
  sku: string;
  flavor_name: string;
  bars_count: BarsCount;
  strength_label: string;
  unit_price_pkr: number;
  quantity: number;
  line_total_pkr: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  city_slug: string;
  area: string;
  full_address: string;
  items: OrderItem[];
  subtotal_pkr: number;
  delivery_fee_pkr: number;
  total_pkr: number;
  payment_method: PaymentMethod;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Insert shapes (columns with DB defaults are optional)
// ---------------------------------------------------------------------------

export type FlavorInsert = Omit<Flavor, "id" | "created_at"> &
  Partial<Pick<Flavor, "id" | "created_at">>;

export type ProductVariantInsert = Omit<ProductVariant, "id"> &
  Partial<Pick<ProductVariant, "id">>;

export type DeliveryCityInsert = Omit<DeliveryCity, "id"> &
  Partial<Pick<DeliveryCity, "id">>;

export type OrderInsert = Omit<
  Order,
  "id" | "created_at" | "payment_method" | "status" | "notes"
> &
  Partial<Pick<Order, "id" | "created_at" | "payment_method" | "status" | "notes">>;

// ---------------------------------------------------------------------------
// Joined / view-model types
// ---------------------------------------------------------------------------

export interface FlavorWithVariants extends Flavor {
  variants: ProductVariant[];
}

// ---------------------------------------------------------------------------
// supabase-js `Database` generic
// ---------------------------------------------------------------------------

/**
 * supabase-js requires Row/Insert/Update to be `Record<string, unknown>`.
 * Interfaces have no implicit index signature, so we map them through a
 * mapped type, which does.
 */
type AsRecord<T> = { [K in keyof T]: T[K] };

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type TableDef<Row, Insert, Rels extends Relationship[] = []> = {
  Row: AsRecord<Row>;
  Insert: AsRecord<Insert>;
  Update: Partial<AsRecord<Insert>>;
  Relationships: Rels;
};

export type Database = {
  public: {
    Tables: {
      flavors: TableDef<Flavor, FlavorInsert>;
      product_variants: TableDef<
        ProductVariant,
        ProductVariantInsert,
        [
          {
            foreignKeyName: "product_variants_flavor_id_fkey";
            columns: ["flavor_id"];
            isOneToOne: false;
            referencedRelation: "flavors";
            referencedColumns: ["id"];
          },
        ]
      >;
      delivery_cities: TableDef<DeliveryCity, DeliveryCityInsert>;
      orders: TableDef<Order, OrderInsert>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
