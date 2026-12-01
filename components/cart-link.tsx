"use client";

import { ShoppingCart } from "lucide-react";
import { usePathname } from "next/navigation";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { getCartCount, useCartStore } from "@/lib/cart-store";
import { localizeHref } from "@/lib/i18n/href";
import { formatCount, plural } from "@/lib/i18n/message";

export function CartLink() {
  const locale = useLocale();
  const { common } = useDictionary();
  // Selecting a number, not the array, so this only re-renders when the count changes.
  const count = useCartStore((state) => getCartCount(state.items));
  const isCurrentPage = usePathname() === localizeHref(locale, "/cart");

  return (
    <LocalizedLink
      href="/cart"
      aria-current={isCurrentPage ? "page" : undefined}
      // The visible text is short ("Cart (2)"). A screen reader gets the counted sentence,
      // which still starts with the visible word, so voice control ("click Cart") works.
      aria-label={plural(locale, common.cart.summary, count)}
      className="flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-muted"
    >
      <ShoppingCart className="size-5" aria-hidden />
      <span>
        {common.cart.label}{" "}
        <span className="tabular-nums">({formatCount(locale, count)})</span>
      </span>
    </LocalizedLink>
  );
}
