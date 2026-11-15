"use client";

import { useState } from "react";

import { ReviewList } from "@/components/review-list";
import { Button } from "@/components/ui/button";
import type { Review, ReviewsPage } from "@/lib/fake-api";

// Shows the first reviews the server sent, and loads more when asked.
export function ReviewsSection({
  productId,
  initialReviews,
  initialCursor,
}: {
  productId: string;
  initialReviews: Review[];
  initialCursor: string | null;
}) {
  const [reviews, setReviews] = useState(initialReviews);
  // Where the next page starts. null means there is nothing more to load.
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function loadMore() {
    if (!cursor || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(
        `/api/products/${productId}/reviews?cursor=${encodeURIComponent(cursor)}`,
      );
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const page: ReviewsPage = await response.json();
      setReviews((current) => [...current, ...page.reviews]);
      setCursor(page.nextCursor);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <ReviewList reviews={reviews} />
      {failed && (
        <p role="alert" className="text-sm font-medium text-destructive">
          We could not load more reviews. Please try again.
        </p>
      )}
      {cursor && (
        <Button
          variant="outline"
          className="h-11"
          onClick={loadMore}
          disabled={loading}
        >
          {loading ? "Loading…" : failed ? "Try again" : "Load more reviews"}
        </Button>
      )}
    </div>
  );
}
