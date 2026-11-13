"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";

// A dynamic import turns the payment form into a separate file,
// downloaded the first time it is shown.
const PaymentForm = dynamic(() => import("@/components/payment-form"), {
  loading: () => <Skeleton className="h-64 w-full" />,
});

export default function CheckoutPage() {
  const { items } = useCart();
  const [paying, setPaying] = useState(false);
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Your cart is empty.{" "}
        <Link href="/products" className="underline underline-offset-4">
          Browse the products
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
      <ul className="divide-y rounded-xl border text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 p-3">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-lg font-semibold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </p>
      {paying ? (
        <PaymentForm />
      ) : (
        <Button className="h-11 w-full" onClick={() => setPaying(true)}>
          Continue to payment
        </Button>
      )}
    </div>
  );
}
