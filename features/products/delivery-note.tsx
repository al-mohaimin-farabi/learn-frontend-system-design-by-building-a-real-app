"use client";

import { Truck } from "lucide-react";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { formatPrice, formatTime } from "@/lib/format";
import { fill } from "@/lib/i18n/message";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";

// The warehouse stops packing at 15:00 UTC every day.
const DAILY_CUTOFF = "2026-01-05T15:00:00Z";

export function DeliveryNote() {
  const locale = useLocale();
  const { details } = useDictionary().products;

  return (
    <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-sm">
      <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        {/* The time and the price are written the way each language writes them, then put
            into the sentence. The sentence itself is one piece: word order differs by language. */}
        {fill(details.deliveryNote, {
          time: formatTime(DAILY_CUTOFF, locale),
          price: formatPrice(FREE_SHIPPING_FROM, locale),
        })}
      </span>
    </p>
  );
}
