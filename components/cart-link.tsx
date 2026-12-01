"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getCartCount, useCartStore } from "@/lib/cart-store";

export function CartLink() {
  // Selecting a number, not the array, so this only re-renders when the count changes.
  const count = useCartStore((state) => getCartCount(state.items));
  const isCurrentPage = usePathname() === "/cart";

  return (
    <Link
      href="/cart"
      aria-current={isCurrentPage ? "page" : undefined}
      className="flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-muted"
    >
      <ShoppingCart className="size-5" aria-hidden />
      <span>
        Cart <span className="tabular-nums">({count})</span>
      </span>
    </Link>
  );
}
