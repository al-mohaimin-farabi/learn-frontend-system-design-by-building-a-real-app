"use client";

import { useEffect, useState } from "react";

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
      {stock > 0 ? `${stock} in stock` : "Sold out"}
    </p>
  );
}
