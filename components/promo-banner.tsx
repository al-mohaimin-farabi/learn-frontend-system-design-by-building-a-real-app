"use client";

import { useEffect, useState } from "react";

type Promo = { text: string; code: string };

// The sale text comes from the marketing API, so it arrives after the page is on screen.
export function PromoBanner() {
  const [promo, setPromo] = useState<Promo>();

  useEffect(() => {
    async function loadPromo() {
      const response = await fetch("/api/promo?delay=800");
      if (response.ok) setPromo(await response.json());
    }
    loadPromo();
  }, []);

  // The box is always there at its final height, so the page below does not
  // move down when the sale text arrives.
  return (
    <div className="flex h-28 flex-col items-center justify-center gap-1 bg-primary px-4 text-center text-primary-foreground sm:h-14 sm:flex-row sm:gap-3">
      {promo && (
        <>
          <p className="text-sm font-medium">{promo.text}</p>
          <p className="text-sm">
            Use code{" "}
            <span className="rounded bg-primary-foreground px-1.5 py-0.5 font-mono font-semibold text-primary">
              {promo.code}
            </span>
          </p>
        </>
      )}
    </div>
  );
}
