"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useReducer, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  canPay,
  checkoutReducer,
  initialCheckoutState,
} from "@/lib/checkout-machine";
import { getCartTotal, useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";

// A dynamic import turns the payment form into a separate file,
// downloaded the first time it is shown.
const PaymentForm = dynamic(() => import("@/components/payment-form"), {
  loading: () => <Skeleton className="h-64 w-full" />,
});

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [checkout, dispatch] = useReducer(
    checkoutReducer,
    initialCheckoutState,
  );
  const total = getCartTotal(items);
  // React updates `checkout` only after this click has finished, so two fast clicks
  // would both still see "payment". A ref changes at once, so the second one stops.
  const paymentInFlight = useRef(false);

  async function pay(cardNumber: string) {
    if (paymentInFlight.current || !canPay(checkout)) return;
    paymentInFlight.current = true;
    dispatch({ type: "PAY" });

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardNumber }),
      });
      const result = await response.json();
      if (!response.ok) {
        dispatch({
          type: "FAIL",
          message: result.error ?? "Something went wrong. Please try again.",
        });
        return;
      }
      clearCart();
      dispatch({ type: "SUCCEED", orderId: result.orderId });
    } catch {
      dispatch({
        type: "FAIL",
        message: "We could not reach the shop. Check your connection.",
      });
    } finally {
      paymentInFlight.current = false;
    }
  }

  // One screen per state: only one of these can ever be on screen.
  if (checkout.status === "success") {
    return (
      <div className="max-w-md space-y-3">
        <h1 className="text-2xl font-bold tracking-tight">Thank you!</h1>
        <p>
          Your order <strong>{checkout.orderId}</strong> is placed. This is a
          practice shop, so nothing was charged.
        </p>
        <Button asChild className="h-11">
          <Link href="/products">Keep shopping</Link>
        </Button>
      </div>
    );
  }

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
      {checkout.status === "review" ? (
        <Button
          className="h-11 w-full"
          onClick={() => dispatch({ type: "CONTINUE" })}
        >
          Continue to payment
        </Button>
      ) : (
        <PaymentForm
          processing={checkout.status === "processing"}
          errorMessage={
            checkout.status === "failure" ? checkout.message : undefined
          }
          onPay={pay}
        />
      )}
    </div>
  );
}
