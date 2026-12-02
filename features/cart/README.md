# cart

## What it owns

The shopper's cart: the items, the quantities and the total. It is kept in the browser's `localStorage` (`cartwheel-cart`) so a refresh keeps it, and a `BroadcastChannel` keeps every open tab in step. It also owns the things that show the cart: the "Add to cart" button, the header link with its live count, and the body of the `/cart` page.

The cart lives in the browser on purpose. It needs no account and no server, and the server can never know what is in it, so the pages that show it are drawn empty first and fill in once the browser has the data.

The price of a cart (the total, a promo code, the free-shipping line) is not decided here: it lives in `lib/pricing.ts`, in whole cents, with its tests next to it (`pnpm test`). The cart page and the checkout both call `getCartTotal` from there.

## Public API (`index.ts`)

| Export                                         | What it is                                                 |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `CartPage`                                     | The body of `/cart` (the route file only re-exports it)    |
| `CartLink`                                     | The header link with the item count                        |
| `CartSync`                                     | Mounted once in the layout: tab sync                       |
| `AddToCartButton`                              | Adds one product, then shows a toast                       |
| `useCartStore`, `getCartCount`                 | Read or change the cart from another feature (checkout)    |
| `CartItem` (type)                              | The shape of one line                                      |

## Must not import

- `checkout` and `products`. They depend on the cart; the cart importing them back would make a circle.
- Any file inside another feature. Use its public entry.

It may use `components/ui`, the shared helpers in `lib/`, and the dictionary.

## How to test it by hand

1. Open a product page and press "Add to cart". The header count goes up and a toast says the product was added.
2. Reload. The count is still there.
3. Open the shop in a second tab and add a product there. The first tab's count changes without a reload.
4. Open `/cart` and use the remove button on a line. The total and the count update.
5. Switch to `/ar`. Numbers are written in Arabic digits and the layout flips.
