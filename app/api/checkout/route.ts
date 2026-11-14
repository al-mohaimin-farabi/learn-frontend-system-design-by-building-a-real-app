import type { NextRequest } from "next/server";

import { placeOrder, readSimulation, toResponse } from "@/lib/fake-api";

// POST /api/checkout   body: { "cardNumber": "4242 4242 4242 4242" }
// The card 4000 0000 0000 0002 is always declined. Taking a payment is not instant,
// so it waits 1.2 seconds unless you pass your own ?delay=.
export async function POST(request: NextRequest) {
  // Never trust the body: it may be missing, not JSON, or the wrong type.
  const body = await request.json().catch(() => null);
  if (!body || typeof body.cardNumber !== "string") {
    return Response.json({ error: "cardNumber is required" }, { status: 400 });
  }

  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() =>
    placeOrder(body.cardNumber, {
      ...simulation,
      delayMs: simulation.delayMs || 1200,
    }),
  );
}
