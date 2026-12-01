"use client";

import { useEffect, useState } from "react";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { plural } from "@/lib/i18n/message";
import { practiceQuery } from "@/lib/practice-query";

const RETRY_MS = 3000;

// Shows the stock, and keeps it up to date while the page is open.
export function LiveStock({
  productId,
  initialStock,
}: {
  productId: string;
  initialStock: number;
}) {
  const locale = useLocale();
  const { details } = useDictionary().products;
  const [stock, setStock] = useState(initialStock);

  // The server pushes updates over a connection that stays open. It is an outside
  // system, so the page connects after it appears and closes the connection on the way out.
  useEffect(() => {
    let source: EventSource | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    function connect() {
      source = new EventSource(
        `/api/products/${productId}/stock${practiceQuery()}`,
      );
      source.addEventListener("stock", (event) => {
        setStock(JSON.parse(event.data).stock);
      });
      source.onerror = () => {
        // If the connection only dropped, the browser reconnects by itself. But if the
        // server answered with an error, it gives up (CLOSED), so we try again later.
        if (source?.readyState === EventSource.CLOSED) {
          source.close();
          retryTimer = setTimeout(connect, RETRY_MS);
        }
      };
    }

    connect();
    return () => {
      clearTimeout(retryTimer);
      source?.close();
    };
  }, [productId]);

  return (
    <p className="text-sm text-muted-foreground">
      {/* The language decides the wording for the number: "1 disponible", "2 disponibles". */}
      {stock > 0 ? plural(locale, details.inStock, stock) : details.soldOut}
    </p>
  );
}
