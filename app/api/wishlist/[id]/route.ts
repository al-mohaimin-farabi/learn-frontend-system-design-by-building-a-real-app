import type { NextRequest } from "next/server";

import { readSimulation, saveWishlistChoice, toResponse } from "@/lib/fake-api";

// PUT /api/wishlist/tote-bag   body: { "liked": true }
// Saving is not instant, so it waits 1 second unless you pass your own ?delay=.
// Add ?fail=100 to make every save fail and watch the heart undo itself.
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  // Never trust the body: it may be missing, not JSON, or the wrong type.
  const body = await request.json().catch(() => null);
  if (!body || typeof body.liked !== "boolean") {
    return Response.json(
      { error: "liked must be true or false" },
      { status: 400 },
    );
  }

  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() =>
    saveWishlistChoice(id, body.liked, {
      ...simulation,
      delayMs: simulation.delayMs || 1000,
    }),
  );
}
