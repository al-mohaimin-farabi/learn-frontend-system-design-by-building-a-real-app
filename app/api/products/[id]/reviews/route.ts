import type { NextRequest } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { rejectForgedRequest } from "@/lib/csrf";
import {
  addReview,
  getReviewsPage,
  readSimulation,
  toResponse,
} from "@/lib/fake-api";
import { parseReviewInput } from "@/lib/review-input";

// More than this is not a review. It also stops a huge body from being read into memory.
const MAX_BODY_BYTES = 5_000;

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

// POST /api/products/tote-bag/reviews          (logged in, with the CSRF token)
//   body: { "rating": 5, "text": "Great", "website": "https://example.com" }
// Answers the saved review. The server decides the author, the id and the date.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // The page hides the form from visitors who are logged out, but that is only
  // politeness: the real checks are here, where nobody can skip them.
  const rejection = await rejectForgedRequest(request);
  if (rejection) return rejection;
  const user = await getCurrentUser();
  if (!user) {
    return Response.json(
      { error: "Log in to write a review." },
      { status: 401 },
    );
  }

  const declaredSize = Number(request.headers.get("content-length") ?? 0);
  if (declaredSize > MAX_BODY_BYTES) {
    return Response.json({ error: "The review is too long." }, { status: 413 });
  }

  const body = await request.json().catch(() => null);
  const parsed = parseReviewInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const simulation = readSimulation(request.nextUrl.searchParams);
  return toResponse(() =>
    addReview(id, { ...parsed.value, author: user.name }, simulation),
  );
}
