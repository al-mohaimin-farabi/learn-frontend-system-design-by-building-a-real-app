import type { NextRequest } from "next/server";

import { getReviewsPage, readSimulation, toResponse } from "@/lib/fake-api";

// GET /api/products/tote-bag/reviews                     the newest reviews
// GET /api/products/tote-bag/reviews?cursor=...&limit=3  the ones after that cursor
// Answers { reviews, nextCursor }. nextCursor is null when there is nothing more.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;

  // The address can hold anything, so only sensible values get through.
  const limit = Number(searchParams.get("limit"));
  const cursor = searchParams.get("cursor") ?? undefined;
  if (cursor && cursor.length > 100) {
    return Response.json({ error: "Invalid cursor" }, { status: 400 });
  }

  const simulation = readSimulation(searchParams);
  return toResponse(
    () =>
      getReviewsPage(
        id,
        {
          cursor,
          limit: Number.isFinite(limit) && limit > 0 ? limit : undefined,
        },
        simulation,
      ),
    request,
    // New reviews must show up, so the browser asks first. Unchanged pages cost a 304.
    "revalidate",
  );
}
