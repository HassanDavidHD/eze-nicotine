"use client";

import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";

export function CartButton() {
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const hydrated = useCartStore((s) => s.hydrated);
  const open = useCartStore((s) => s.open);

  return (
    <button
      type="button"
      onClick={open}
      aria-label={`Cart, ${hydrated ? count : 0} items`}
      className="relative inline-flex h-10 items-center gap-2 rounded-full bg-eze-dark px-4 text-sm font-semibold text-white transition hover:bg-eze-emerald focus:outline-none focus-visible:ring-2 focus-visible:ring-eze-mint"
    >
      <ShoppingBag className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">Cart</span>
      {hydrated && count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-eze-mint px-1 text-[11px] font-bold text-eze-dark ring-2 ring-white">
          {count}
        </span>
      )}
    </button>
  );
}
