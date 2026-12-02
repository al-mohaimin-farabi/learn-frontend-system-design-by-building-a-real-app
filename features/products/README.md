# products

## What it owns

Showing products: the list with its category filter and sort order (kept in the address, so a link can be shared), the product card, the quick-view dialog, the product page's details, the live stock count (Server-Sent Events) and the delivery note. The "Best match" sort uses a deliberately slow scoring helper (`relevance.ts`) that yields to the browser (`yield-to-main.ts`) so the page stays responsive.

The product data itself comes from `lib/fake-api`, the stand-in for a real backend.

## Public API

`index.ts` (safe in the browser):

| Export                                           | What it is                                              |
| ------------------------------------------------ | ------------------------------------------------------- |
| `ProductGrid`                                    | The filtered and sorted list (reads the address)        |
| `ProductList`                                    | Only the cards, no state; used by search and home       |
| `ProductToolbar`                                 | The category and sort buttons                           |
| `DeliveryNote`                                   | "Order before ... and it ships today"                   |
| `ALL_CATEGORIES`, `DEFAULT_SORT`, `getCategories` | The filter vocabulary, one home for it                  |

`server.ts` (route handlers and Server Components only):

| Export           | What it is                                                           |
| ---------------- | -------------------------------------------------------------------- |
| `ProductDetails` | The product page's main block. It reads the language on the server   |

`ProductDetails` is kept out of `index.ts` on purpose: a Client Component such as the search box imports `ProductList` from `index.ts`, and a server-only file there would break the browser bundle (decision 0001).

## Must not import

- `search`, `home`, `reviews`. Search and home depend on products, not the other way round.
- Any file inside another feature. It uses `@/features/cart` (the add button) and `@/features/wishlist` (the heart) through their public entries.

## How to test it by hand

1. Open `/en/products`. Press a category button: the address gets `?category=Home`. Press Back: the filter undoes.
2. Pick "Name A to Z". The order changes and the address changes. Reload: it is kept.
3. Press "Quick view" on a card. A dialog opens with focus inside. Escape closes it and focus returns to the button.
4. Open a product page. The stock line says "N in stock". With `?delay=2000` on the address, the page still draws.
5. Stay on a product page for a few seconds. The pretend warehouse in `lib/live-stock.ts` sells (and restocks) products, so the "in stock" number changes on its own, without a reload.
