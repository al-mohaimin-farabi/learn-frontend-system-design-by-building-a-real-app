# checkout

## What it owns

Paying for the cart, in two versions that share one engine:

- `CheckoutPage`: the classic checkout. Review the order, press "Continue to payment", then pay.
- `NewCheckoutPage`: the single-page checkout. The order and the payment form are on one screen.

Which one a visitor sees is decided on the server by the `newCheckout` flag (see `app/[lang]/checkout/page.tsx` and decision 0003). Both use `useCheckout`, the state machine in `checkout-machine.ts`, `payment-form.tsx` (and its validation) and the pieces in `checkout-parts.tsx`, so the payment logic exists once. The route sends the card number to `/api/checkout`, which never retries, because a retry could charge twice.

## Public API (`index.ts`)

| Export            | What it is                                                           |
| ----------------- | -------------------------------------------------------------------- |
| `CheckoutPage`    | The classic two-step checkout                                        |
| `NewCheckoutPage` | The single-page checkout, shipped behind the flag                    |

There is no `server.ts`. The flag decision stays in the route, because choosing a version for a visitor is a routing concern.

## Must not import

- `products`, `reviews`, `search`, `home`: checkout has no use for them.
- Any file inside another feature. It reads the cart through `@/features/cart`.
- `lib/flags`. The route decides; the checkout components do not know a flag exists.

## How to test it by hand

1. Add a product to the cart, then open `/en/checkout?flag.newCheckout=off`. You get the two-step version: a "Continue to payment" button first.
2. Open `/en/checkout?flag.newCheckout=on`. The order and the card form are on one screen. (The address override works in development, or when `ALLOW_FLAG_OVERRIDES=true`.)
3. In either version, pay with any card number. You see "Thank you!" and an order number, and the cart is empty.
4. Pay with `4000 0000 0000 0002`. The card is declined, the form stays, and the button says "Try again".
5. Submit the form empty. A summary of problems appears, focus moves to it, and each line links to its field.
6. Reload with an empty cart. Both versions show "Your cart is empty."
7. In the page source, `data-checkout="classic"` or `data-checkout="single-page"` says which version the server sent.
