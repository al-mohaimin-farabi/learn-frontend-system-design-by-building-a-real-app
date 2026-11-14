// The checkout as a state machine: exactly one state at a time, and a short list of
// events each state accepts. An event a state doesn't list is ignored, so impossible
// screens (paying twice, loading and an error together) can't happen.
//
//   review --CONTINUE--> payment --PAY--> processing --SUCCEED--> success
//                                              |
//                                              +--FAIL--> failure --PAY--> processing
//                                                         (try again)

export type CheckoutState =
  | { status: "review" }
  | { status: "payment" }
  | { status: "processing" }
  | { status: "success"; orderId: string }
  | { status: "failure"; message: string };

export type CheckoutEvent =
  | { type: "CONTINUE" }
  | { type: "PAY" }
  | { type: "SUCCEED"; orderId: string }
  | { type: "FAIL"; message: string };

export const initialCheckoutState: CheckoutState = { status: "review" };

export function checkoutReducer(
  state: CheckoutState,
  event: CheckoutEvent,
): CheckoutState {
  switch (state.status) {
    case "review":
      return event.type === "CONTINUE" ? { status: "payment" } : state;

    case "payment":
      return event.type === "PAY" ? { status: "processing" } : state;

    case "processing":
      if (event.type === "SUCCEED")
        return { status: "success", orderId: event.orderId };
      if (event.type === "FAIL")
        return { status: "failure", message: event.message };
      return state;

    case "failure":
      // Trying again goes straight back to processing.
      return event.type === "PAY" ? { status: "processing" } : state;

    case "success":
      // The end: nothing can happen after an order is placed.
      return state;
  }
}

// Whether the pay button may start a payment right now.
export function canPay(state: CheckoutState) {
  return state.status === "payment" || state.status === "failure";
}
