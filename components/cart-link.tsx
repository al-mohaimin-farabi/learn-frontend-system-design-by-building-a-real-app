"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { useCart } from "@/components/cart-provider";

export function CartLink() {
  const { items } = useCart();
  const count = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <Link
      href="/cart"
      className="flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-muted"
    >
      <ShoppingCart className="size-5" aria-hidden />
      <span>
        Cart <span className="tabular-nums">({count})</span>
      </span>
    </Link>
  );
}
