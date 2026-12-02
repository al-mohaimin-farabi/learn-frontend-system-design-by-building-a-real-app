"use client";

import { useDictionary } from "@/components/i18n-provider";

import { EmptyCheckout, OrderPlaced, OrderSummary } from "./checkout-parts";
import PaymentForm from "./payment-form";
import { useCheckout } from "./use-checkout";

// The new checkout, shipped behind the "newCheckout" flag: the whole order and the payment
// form on one screen, with no "Continue" step in between. It starts in the "payment" state
// of the same state machine, so nothing about paying is written twice.
export function NewCheckoutPage() {
  const text = useDictionary().checkout;
  const { items, total, checkout, pay } = useCheckout({ status: "payment" });

  if (checkout.status === "success") {
    return <OrderPlaced orderId={checkout.orderId} />;
  }
  if (items.length === 0) return <EmptyCheckout />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{text.title}</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        <OrderSummary items={items} total={total} />
        {/* The payment form is already on screen, so focus stays where the visitor
            put it instead of jumping to the form's heading. */}
        <PaymentForm
          moveFocus={false}
          processing={checkout.status === "processing"}
          errorMessage={
            checkout.status === "failure" ? checkout.message : undefined
          }
          onPay={pay}
        />
      </div>
    </div>
  );
}
