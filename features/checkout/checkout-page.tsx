"use client";

import dynamic from "next/dynamic";

import { useDictionary } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { EmptyCheckout, OrderPlaced, OrderSummary } from "./checkout-parts";
import { useCheckout } from "./use-checkout";

// A dynamic import turns the payment form into a separate file,
// downloaded the first time it is shown.
const PaymentForm = dynamic(() => import("./payment-form"), {
  loading: () => <Skeleton className="h-64 w-full" />,
});

// The original checkout: review the order first, then press "Continue to payment".
export function CheckoutPage() {
  const text = useDictionary().checkout;
  const { items, total, checkout, dispatch, pay } = useCheckout();

  // One screen per state: only one of these can ever be on screen.
  if (checkout.status === "success") {
    return <OrderPlaced orderId={checkout.orderId} />;
  }
  if (items.length === 0) return <EmptyCheckout />;

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{text.title}</h1>
      <OrderSummary items={items} total={total} />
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
