"use client";

import { useEffect, useState } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { fetchJson } from "@/lib/fetch-json";

type Promo = { text: string; code: string };

// The sale text comes from the marketing API, so it arrives after the page is on screen.
export function PromoBanner() {
  const { common } = useDictionary();
  const [promo, setPromo] = useState<Promo>();

  useEffect(() => {
    async function loadPromo() {
      try {
        setPromo(
          await fetchJson<Promo>("/api/promo?delay=800", { retries: 2 }),
        );
      } catch {
        // The banner is a nice extra. Without it, the page is still fine.
      }
    }
    loadPromo();
  }, []);

  // The box is always there at its final height, so the page below does not
  // move down when the sale text arrives.
  return (
    // An aside is a landmark: screen reader users can jump to it, or past it, and no text
    // floats outside every landmark.
    <aside
      aria-label={common.promo.label}
      className="flex h-28 flex-col items-center justify-center gap-1 bg-primary px-4 text-center text-primary-foreground sm:h-14 sm:flex-row sm:gap-3"
    >
      {promo && (
        <>
          {/* The sale text comes from the API in English. dir="auto" makes it read left to right
              even on an Arabic page, so its full stop stays at the end. */}
          <p dir="auto" className="text-sm font-medium">
            {promo.text}
          </p>
          <p className="text-sm">
            {common.promo.useCode}{" "}
            <span className="rounded bg-primary-foreground px-1.5 py-0.5 font-mono font-semibold text-primary">
              {promo.code}
            </span>
          </p>
        </>
      )}
    </aside>
  );
}
