import { useReducer, useRef } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { useCartStore } from "@/features/cart";
import { describeErrorAsSentence } from "@/lib/describe-error";
import { fetchJson } from "@/lib/fetch-json";
import { getCartTotal } from "@/lib/pricing";

import {
  type CheckoutState,
  canPay,
  checkoutReducer,
  initialCheckoutState,
} from "./checkout-machine";

// Everything both checkouts share: the cart, the state machine and the payment itself.
// The two pages only differ in how they lay it out, so none of this is written twice.
export function useCheckout(startState: CheckoutState = initialCheckoutState) {
  const dictionary = useDictionary();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [checkout, dispatch] = useReducer(checkoutReducer, startState);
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

  return { items, total: getCartTotal(items), checkout, dispatch, pay };
}
