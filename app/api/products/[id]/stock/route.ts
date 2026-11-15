import type { NextRequest } from "next/server";

import { getProduct, readSimulation, SimulatedFailure } from "@/lib/fake-api";
import { getLiveStock, subscribeToStock } from "@/lib/live-stock";

const KEEP_ALIVE_MS = 15_000;

// GET /api/products/tote-bag/stock
// A Server-Sent Events stream: the connection stays open, and the server writes a
// small message each time the stock changes. Open it in the browser to watch it.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  let product;
  try {
    product = await getProduct(
      id,
      readSimulation(request.nextUrl.searchParams),
    );
  } catch (error) {
    // A plain error status: an EventSource that gets one gives up, and the page retries.
    if (error instanceof SimulatedFailure) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
  if (!product) return Response.json({ error: "Not found" }, { status: 404 });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Each message is text: an event name, a data line, and a blank line to finish it.
      const send = (stock: number) =>
        controller.enqueue(
          encoder.encode(
            `event: stock\ndata: ${JSON.stringify({ stock })}\n\n`,
          ),
        );

      // Say the current number straight away, so the page doesn't wait for a change.
      send(getLiveStock(id, product.stock));
      const unsubscribe = subscribeToStock(id, product.stock, send);

      // A line starting with ":" is a comment. It keeps proxies from closing a quiet connection.
      const keepAlive = setInterval(
        () => controller.enqueue(encoder.encode(": keep-alive\n\n")),
        KEEP_ALIVE_MS,
      );

      // The visitor left or closed the tab: stop sending and clean up.
      request.signal.addEventListener("abort", () => {
        clearInterval(keepAlive);
        unsubscribe();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
