"use client";

import { useState } from "react";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { buildInventory, INVENTORY_SIZE } from "@/lib/inventory";
import { formatPrice } from "@/lib/format";
import { plural } from "@/lib/i18n/message";

const ROW_HEIGHT = 48;
const WINDOW_HEIGHT = 480;
const EXTRA_ROWS = 5; // drawn above and below, so fast scrolling shows no gaps

const ROWS = buildInventory();

// Draws only the rows that are inside the scrolling window (plus a few spare),
// so 10,000 rows cost the same as about 20.
export function InventoryTable() {
  const locale = useLocale();
  const { seller } = useDictionary().products;
  const [scrollTop, setScrollTop] = useState(0);

  const firstRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - EXTRA_ROWS);
  const lastRow = Math.min(
    ROWS.length - 1,
    Math.ceil((scrollTop + WINDOW_HEIGHT) / ROW_HEIGHT) + EXTRA_ROWS,
  );
  const visibleRows = ROWS.slice(firstRow, lastRow + 1);

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        {plural(locale, seller.count, INVENTORY_SIZE)}
      </p>
      <div
        data-inventory
        className="overflow-auto rounded-xl border"
        style={{ height: WINDOW_HEIGHT }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        tabIndex={0}
        role="region"
        aria-label={seller.region}
      >
        {/* A tall empty box, so the scrollbar is the size of the full list. */}
        <div
          className="relative"
          style={{ height: ROWS.length * ROW_HEIGHT, minWidth: 480 }}
        >
          {visibleRows.map((row) => (
            <div
              key={row.id}
              data-row
              className="absolute inset-x-0 flex items-center gap-3 border-b px-3 text-sm"
              style={{ top: (row.id - 1) * ROW_HEIGHT, height: ROW_HEIGHT }}
            >
              <span className="min-w-0 flex-1 truncate font-medium">
                {row.name}
              </span>
              <span className="w-20 shrink-0 font-mono text-xs text-muted-foreground">
                {row.sku}
              </span>
              <span className="w-16 shrink-0 text-right tabular-nums">
                {row.stock}
              </span>
              <span className="w-16 shrink-0 text-right tabular-nums">
                {formatPrice(row.price, locale)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
