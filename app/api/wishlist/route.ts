import type { NextRequest } from "next/server";

import { getWishlist, readSimulation, toResponse } from "@/lib/fake-api";

// GET /api/wishlist   ->   { "likedIds": ["tote-bag"] }
// What the server has saved. Open it in a tab after going back online to check that
// the changes you made offline really arrived.
export function GET(request: NextRequest) {
  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() => getWishlist(simulation));
}
