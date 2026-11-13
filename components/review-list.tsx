import { Star } from "lucide-react";

import type { Review } from "@/lib/fake-api";
import { formatDate } from "@/lib/format";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li key={review.id} className="rounded-lg border p-3 text-sm">
          <p className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{review.author}</span>
            <span className="text-muted-foreground">
              {formatDate(review.date)}
            </span>
          </p>
          <p className="flex items-center gap-1 text-muted-foreground">
            <Star className="size-4" aria-hidden />
            {review.rating} out of 5
          </p>
          <p className="mt-1">{review.text}</p>
        </li>
      ))}
    </ul>
  );
}
