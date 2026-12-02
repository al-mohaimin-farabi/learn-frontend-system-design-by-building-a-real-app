# seller

## What it owns

The seller's inventory table: 10,000 generated rows (`inventory.ts`). Only the rows inside the scrolling window, plus a few spare, are put in the page (windowing), so 10,000 rows cost about as much as 20.

## Public API (`index.ts`)

| Export           | What it is              |
| ---------------- | ----------------------- |
| `InventoryTable` | The scrolling table     |

## Must not import

- Any other feature. It needs nothing from them, and should keep it that way.

## How to test it by hand

1. Open `/en/seller` and scroll to the bottom quickly. Scrolling stays smooth.
2. In DevTools, look at the table in the Elements panel: only about 20 rows exist in the page at any time.
3. Switch to `/ar`. The table flips to right-to-left and numbers use Arabic digits.
