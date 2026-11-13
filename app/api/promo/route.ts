import type { NextRequest } from "next/server";

import { getPromo, readSimulation, toResponse } from "@/lib/fake-api";

// GET /api/promo: the current sale, as a marketing tool would serve it.
export function GET(request: NextRequest) {
  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() => getPromo(simulation));
}
