# wishlist

## What it owns

The heart on a product page. Pressing it changes the heart at once (optimistic) and tells the server in the background. If the server refuses, the heart goes back and a toast says why. With no connection, the change is queued in `localStorage` (`cartwheel-wishlist`) and sent when the browser is back online, one request per product with the last answer.

## Public API (`index.ts`)

| Export           | What it is                                                    |
| ---------------- | ------------------------------------------------------------- |
| `WishlistButton` | The heart for one product                                     |
| `WishlistSync`   | Mounted once in the layout: sends the queue when back online  |

## Must not import

- `products`. The product page uses the heart, so the heart must not know about products.
- Any file inside another feature.

## How to test it by hand

1. Open a product page and press the heart. It fills at once.
2. Reload. It is still filled.
3. In DevTools, set the network to Offline and press the heart. A toast says the change will be saved when you are back online.
4. Set the network back to Online. A toast says the change was saved.
5. Add `?fail=100` to the address and press the heart. It fills, then goes back, and a toast says it could not be saved.
