"use client";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { type CartItem, getCartCount } from "@/features/cart";
import { focusOnMount } from "@/lib/focus";
import { formatPrice } from "@/lib/format";
import { fill, formatCount, plural } from "@/lib/i18n/message";

// The pieces both checkouts show, so the old and the new one can not drift apart.

export function EmptyCheckout() {
  const text = useDictionary().checkout;

  return (
    <p className="text-muted-foreground">
      {text.empty}{" "}
      <LocalizedLink href="/products" className="underline underline-offset-4">
        {text.browse}
      </LocalizedLink>
      .
    </p>
  );
}

export function OrderPlaced({ orderId }: { orderId: string }) {
  const text = useDictionary().checkout;
  // The sentence has the order number in the middle in English and elsewhere in other
  // languages, so the number is put in its place instead of being glued to two halves.
  const [beforeOrder, afterOrder] = text.orderPlaced.split("{orderId}");

  return (
    <div className="max-w-md space-y-3">
      {/* Focus moves here, so a screen reader announces that the order went through. */}
      <h1
        ref={focusOnMount}
        tabIndex={-1}
        className="text-2xl font-bold tracking-tight focus:outline-none"
      >
        {text.thankYou}
      </h1>
      <p>
        {beforeOrder}
        <strong>
          <bdi>{orderId}</bdi>
        </strong>
        {afterOrder}
      </p>
      <Button asChild className="h-11">
        <LocalizedLink href="/products">{text.keepShopping}</LocalizedLink>
      </Button>
    </div>
  );
}

// What is being bought: the count, every line and the total.
export function OrderSummary({
  items,
  total,
}: {
  items: CartItem[];
  total: number;
}) {
  const dictionary = useDictionary();
  const text = dictionary.checkout;
  const locale = useLocale();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {plural(locale, dictionary.cart.itemCount, getCartCount(items))}
      </p>
      <ul className="divide-y rounded-xl border text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 p-3">
            <span>
              {fill(text.lineItem, {
                quantity: formatCount(locale, item.quantity),
                name: item.name,
              })}
            </span>
            <span>{formatPrice(item.price * item.quantity, locale)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-lg font-semibold">
        <span>{text.total}</span>
        <span>{formatPrice(total, locale)}</span>
      </p>
    </div>
  );
}
