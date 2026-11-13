import type { NextRequest } from "next/server";

import { getReviews, readSimulation, toResponse } from "@/lib/fake-api";

// GET /api/products/tote-bag/reviews
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() => getReviews(id, simulation));
}
