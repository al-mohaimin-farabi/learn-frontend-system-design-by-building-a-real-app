import type { NextRequest } from "next/server";

import { getProducts, readSimulation, toResponse } from "@/lib/fake-api";

// GET /api/products   (add ?delay=2000 or ?fail=50 to simulate trouble)
export function GET(request: NextRequest) {
  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() => getProducts(simulation));
}
