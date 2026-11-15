import type { NextRequest } from "next/server";

import { readSimulation, searchProducts, toResponse } from "@/lib/fake-api";

// A short query matches almost everything, so a real search takes longest for it.
// This makes answers arrive out of order when you type fast, like on a real server.
function searchDelayMs(query: string) {
  return Math.max(300, 1500 - query.length * 400);
}

// GET /api/search?q=candle   (add ?delay=2000 or ?fail=50 to simulate trouble)
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get("q") ?? "").trim().slice(0, 100);
  if (!query) return Response.json([]);

  const simulation = readSimulation(params);
  return toResponse(
    () =>
      searchProducts(query, {
        ...simulation,
        delayMs: simulation.delayMs || searchDelayMs(query),
      }),
    request,
    // Typing the same word again within a minute is answered from the browser's copy.
    "short",
  );
}
