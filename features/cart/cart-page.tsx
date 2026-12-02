"use client";

import Image from "next/image";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { fill, formatCount, plural } from "@/lib/i18n/message";
import { getCartTotal } from "@/lib/pricing";

import { getCartCount, useCartStore } from "./cart-store";

export function CartPage() {
  const dictionary = useDictionary().cart;
  const locale = useLocale();
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = getCartTotal(items);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{dictionary.title}</h1>
      {items.length === 0 ? (
        <p className="text-muted-foreground">
          {dictionary.empty}{" "}
          <LocalizedLink
            href="/products"
            className="underline underline-offset-4"
          >
            {dictionary.browse}
          </LocalizedLink>
          .
        </p>
      ) : (
        <>
          {/* "1 item" or "2 items": the language decides the form (Arabic has six). */}
          <p className="text-sm text-muted-foreground">
            {plural(locale, dictionary.itemCount, getCartCount(items))}
          </p>
          <ul className="divide-y rounded-xl border">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <Image
                  src={item.image}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 rounded-lg border"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {fill(dictionary.priceLine, {
                      quantity: formatCount(locale, item.quantity),
                      price: formatPrice(item.price, locale),
                    })}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="h-11"
                  onClick={() => removeItem(item.id)}
                  // Every row says "Remove", so the label names the product for screen readers.
                  aria-label={fill(dictionary.removeItem, { name: item.name })}
                >
                  {dictionary.remove}
                </Button>
              </li>
            ))}
          </ul>
          <p className="flex items-center justify-between text-lg font-semibold">
            <span>{dictionary.total}</span>
            <span>{formatPrice(total, locale)}</span>
          </p>
          <Button asChild className="h-11 w-full sm:w-auto sm:px-8">
            <LocalizedLink href="/checkout">
              {dictionary.checkout}
            </LocalizedLink>
          </Button>
        </>
      )}
    </div>
  );
}
