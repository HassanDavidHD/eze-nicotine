import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BarsCount } from "@/types/database";

export interface CartItem {
  variantId: string;
  sku: string;
  flavorName: string;
  flavorSlug: string;
  barsCount: BarsCount;
  strengthLabel: string;
  nicotineMg: number;
  unitPricePkr: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  /** true once localStorage has been read on the client (avoids hydration flicker). */
  hydrated: boolean;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  setHydrated: () => void;
  totalItems: () => number;
  subtotalPkr: () => number;
}

const MAX_QTY = 10;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      hydrated: false,

      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) }
                  : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: Math.min(MAX_QTY, quantity) }] };
        }),

      removeItem: (variantId) =>
        set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),

      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) =>
                  i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i,
                ),
        })),

      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      setHydrated: () => set({ hydrated: true }),

      totalItems: () => get().items.reduce((n, i) => n + i.quantity, 0),
      subtotalPkr: () => get().items.reduce((n, i) => n + i.unitPricePkr * i.quantity, 0),
    }),
    {
      name: "eze-cart",
      storage: createJSONStorage(() => window.localStorage), // throws on the server → persist skips storage there
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
