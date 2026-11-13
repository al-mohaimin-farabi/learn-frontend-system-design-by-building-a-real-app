"use client";

import { Truck } from "lucide-react";

import { formatPrice, formatTime } from "@/lib/format";

// The warehouse stops packing at 15:00 UTC every day.
const DAILY_CUTOFF = "2026-01-05T15:00:00Z";
const FREE_SHIPPING_FROM = 50;

export function DeliveryNote() {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-sm">
      <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        Order before {formatTime(DAILY_CUTOFF)} UTC and it ships today. Free
        shipping over {formatPrice(FREE_SHIPPING_FROM)}.
      </span>
    </p>
  );
}
