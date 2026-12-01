import { Star } from "lucide-react";

import type { Review } from "@/lib/fake-api";
import { formatDate } from "@/lib/format";
import { toSafeUrl } from "@/lib/safe-url";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => {
        // Checked again here, not only when the review was saved: a link that starts
        // with "javascript:" would run code when clicked.
        const website = toSafeUrl(review.website);
        return (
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
            {/* Written as plain text between tags, never as HTML: React turns a typed
              "<script>" into harmless words. Do not use dangerouslySetInnerHTML here. */}
            <p className="mt-1">{review.text}</p>
            {website && (
              <a
                href={website}
                target="_blank"
                // nofollow ugc: search engines must not treat a visitor’s link as our endorsement.
                rel="noopener noreferrer nofollow ugc"
                className="mt-1 inline-block break-all underline underline-offset-4"
              >
                {website}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
