"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// The payment step is only needed by people who reach it, so it is its own
// file: the browser downloads it when "Continue to payment" is pressed,
// not with the rest of the checkout page.
export default function PaymentForm() {
  function pay(event: React.FormEvent) {
    event.preventDefault();
    toast.success("Thanks! This is a practice shop, so nothing was charged.");
  }

  return (
    <form onSubmit={pay} className="space-y-3">
      <h2 className="text-lg font-semibold">Payment</h2>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Card number</span>
        <Input
          className="h-11"
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="4242 4242 4242 4242"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Expiry</span>
          <Input className="h-11" autoComplete="cc-exp" placeholder="MM / YY" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">CVC</span>
          <Input className="h-11" autoComplete="cc-csc" placeholder="123" />
        </label>
      </div>
      <Button type="submit" className="h-11 w-full">
        Pay now
      </Button>
    </form>
  );
}
