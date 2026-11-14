"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getCartTotal, useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = getCartTotal(items);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Your cart</h1>
      {items.length === 0 ? (
        <p className="text-muted-foreground">
          Your cart is empty.{" "}
          <Link href="/products" className="underline underline-offset-4">
            Browse the products
          </Link>
          .
        </p>
      ) : (
        <>
          <ul className="divide-y rounded-xl border">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <Image
                  src={item.image}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 rounded-lg border"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="h-11"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
          <p className="flex items-center justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </p>
          <Button asChild className="h-11 w-full sm:w-auto sm:px-8">
            <Link href="/checkout">Checkout</Link>
          </Button>
        </>
      )}
    </div>
  );
}
