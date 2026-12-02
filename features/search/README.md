# search

## What it owns

Search as you type. The box waits until the visitor stops typing for a moment (debounce), sends one request, and cancels the one before it, so a slow old answer can never replace a newer one. Results are drawn with the shared product cards.

## Public API (`index.ts`)

| Export      | What it is                           |
| ----------- | ------------------------------------ |
| `SearchBox` | The input and its results            |

## Must not import

- `cart`, `wishlist`, `checkout`. Search reaches them only through the cards in `products`.
- Any file inside another feature. It uses `ProductList` from `@/features/products`.

## How to test it by hand

1. Open `/en/search` and type `candle`. After a short pause the results appear.
2. Open the Network panel and type quickly: only one request goes out, and a request that was already running shows as cancelled.
3. Type something that matches nothing. A "no products match" message appears.
4. Add `?fail=100` to the address and search. A friendly error appears, with a retry button.
