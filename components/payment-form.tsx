"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// The payment step is only needed by people who reach it, so it is its own
// file: the browser downloads it when "Continue to payment" is pressed,
// not with the rest of the checkout page.
export default function PaymentForm({
  processing,
  errorMessage,
  onPay,
}: {
  processing: boolean;
  errorMessage?: string;
  onPay: (cardNumber: string) => void;
}) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cardNumber = new FormData(event.currentTarget).get("cardNumber");
    onPay(String(cardNumber ?? ""));
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-lg font-semibold">Payment</h2>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Card number</span>
        <Input
          name="cardNumber"
          className="h-11"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
          required
          disabled={processing}
        />
      </label>
      <p className="text-xs text-muted-foreground">
        Practice shop: any number works. 4000 0000 0000 0002 is always declined.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Expiry</span>
          <Input
            className="h-11"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            disabled={processing}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">CVC</span>
          <Input
            className="h-11"
            autoComplete="cc-csc"
            placeholder="123"
            disabled={processing}
          />
        </label>
      </div>
      {errorMessage && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorMessage}
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={processing}>
        {processing ? "Processing…" : errorMessage ? "Try again" : "Pay now"}
      </Button>
    </form>
  );
}
