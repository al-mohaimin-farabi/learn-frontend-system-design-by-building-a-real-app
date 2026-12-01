"use client";

import dynamic from "next/dynamic";
import { useReducer, useRef } from "react";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  canPay,
  checkoutReducer,
  initialCheckoutState,
} from "@/lib/checkout-machine";
import { getCartCount, getCartTotal, useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { describeErrorAsSentence } from "@/lib/describe-error";
import { fetchJson } from "@/lib/fetch-json";
import { focusOnMount } from "@/lib/focus";
import { fill, formatCount, plural } from "@/lib/i18n/message";

// A dynamic import turns the payment form into a separate file,
// downloaded the first time it is shown.
const PaymentForm = dynamic(() => import("@/components/payment-form"), {
  loading: () => <Skeleton className="h-64 w-full" />,
});

export default function CheckoutPage() {
  const dictionary = useDictionary();
  const text = dictionary.checkout;
  const locale = useLocale();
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
      // Never retried: sending a payment twice could charge the card twice.
      const result = await fetchJson<{ orderId: string }>("/api/checkout", {
        method: "POST",
        json: { cardNumber },
        timeoutMs: 15000,
      });
      clearCart();
      dispatch({ type: "SUCCEED", orderId: result.orderId });
    } catch (error) {
      // The same friendly wording as everywhere else, and a declined card keeps the
      // server's own reason ("Your card was declined.").
      dispatch({
        type: "FAIL",
        message: describeErrorAsSentence(error, dictionary.errors),
      });
    } finally {
      paymentInFlight.current = false;
    }
  }

  // One screen per state: only one of these can ever be on screen.
  if (checkout.status === "success") {
    // The sentence has the order number in the middle in English and elsewhere in other
    // languages, so the number is put in its place instead of being glued to two halves.
    const [beforeOrder, afterOrder] = text.orderPlaced.split("{orderId}");

    return (
      <div className="max-w-md space-y-3">
        {/* Focus moves here, so a screen reader announces that the order went through. */}
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight focus:outline-none"
        >
          {text.thankYou}
        </h1>
        <p>
          {beforeOrder}
          <strong>
            <bdi>{checkout.orderId}</bdi>
          </strong>
          {afterOrder}
        </p>
        <Button asChild className="h-11">
          <LocalizedLink href="/products">{text.keepShopping}</LocalizedLink>
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        {text.empty}{" "}
        <LocalizedLink
          href="/products"
          className="underline underline-offset-4"
        >
          {text.browse}
        </LocalizedLink>
        .
      </p>
    );
  }

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{text.title}</h1>
      <p className="text-sm text-muted-foreground">
        {plural(locale, dictionary.cart.itemCount, getCartCount(items))}
      </p>
      <ul className="divide-y rounded-xl border text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 p-3">
            <span>
              {fill(text.lineItem, {
                quantity: formatCount(locale, item.quantity),
                name: item.name,
              })}
            </span>
            <span>{formatPrice(item.price * item.quantity, locale)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-lg font-semibold">
        <span>{text.total}</span>
        <span>{formatPrice(total, locale)}</span>
      </p>
      {checkout.status === "review" ? (
        <Button
          className="h-11 w-full"
          onClick={() => dispatch({ type: "CONTINUE" })}
        >
          {text.continueToPayment}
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
