"use client";

import { useState } from "react";

import { ErrorNotice } from "@/components/error-notice";
import { useDictionary } from "@/components/i18n-provider";
import { ReviewForm } from "@/components/review-form";
import { ReviewList } from "@/components/review-list";
import { Button } from "@/components/ui/button";
import type { Review, ReviewsPage } from "@/lib/fake-api";
import { fetchJson } from "@/lib/fetch-json";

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
  const dictionary = useDictionary().reviews;
  const [reviews, setReviews] = useState(initialReviews);
  // Where the next page starts. null means there is nothing more to load.
  const [cursor, setCursor] = useState(initialCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>();

  async function loadMore() {
    if (!cursor || loading) return;
    setLoading(true);
    setError(undefined);
    try {
      // Loading a page of reviews only reads, so it is safe to try again.
      const page = await fetchJson<ReviewsPage>(
        `/api/products/${productId}/reviews?cursor=${encodeURIComponent(cursor)}`,
        { retries: 2 },
      );
      setReviews((current) => [...current, ...page.reviews]);
      setCursor(page.nextCursor);
    } catch (caught) {
      setError(caught);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <ReviewForm
        productId={productId}
        // The newest review goes to the top, where the list is sorted newest first.
        onAdded={(review) => setReviews((current) => [review, ...current])}
      />
      <ReviewList reviews={reviews} />
      {error !== undefined && !loading && (
        <ErrorNotice error={error} onRetry={loadMore} />
      )}
      {cursor && error === undefined && (
        <Button
          variant="outline"
          className="h-11"
          onClick={loadMore}
          disabled={loading}
        >
          {loading ? dictionary.loading : dictionary.loadMore}
        </Button>
      )}
    </div>
  );
}
