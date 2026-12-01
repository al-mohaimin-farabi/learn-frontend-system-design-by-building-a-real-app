"use client";

import Link from "next/link";
import { useState } from "react";

import { ErrorNotice } from "@/components/error-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Review } from "@/lib/fake-api";
import { fetchJson } from "@/lib/fetch-json";
import { REVIEW_LIMITS } from "@/lib/review-input";
import { csrfHeaders, useSessionStore } from "@/lib/session-store";

// A form to write a review. What is typed here is never trusted: the server checks it
// again, and the page draws it as plain text, so a "script" in a review is only words.
export function ReviewForm({
  productId,
  onAdded,
}: {
  productId: string;
  onAdded: (review: Review) => void;
}) {
  const user = useSessionStore((state) => state.user);
  const csrfToken = useSessionStore((state) => state.csrfToken);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<unknown>();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);

    setSending(true);
    setError(undefined);
    try {
      // No retries: sending the same review twice would post it twice.
      const review = await fetchJson<Review>(
        `/api/products/${productId}/reviews`,
        {
          method: "POST",
          headers: csrfHeaders(csrfToken),
          json: {
            rating: Number(data.get("rating")),
            text: data.get("text"),
            website: data.get("website"),
          },
        },
      );
      onAdded(review);
      form.reset();
    } catch (caught) {
      setError(caught);
    } finally {
      setSending(false);
    }
  }

  // Not asked yet: show nothing, instead of a form that may disappear.
  if (user === undefined) return null;

  if (user === null) {
    return (
      <p className="text-sm">
        <Link href="/login" className="underline underline-offset-4">
          Log in
        </Link>{" "}
        to write a review.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-3">
      <h3 className="font-medium">Write a review as {user.name}</h3>
      <div className="space-y-1">
        <Label htmlFor="review-rating">Rating (1 to 5)</Label>
        <Input
          id="review-rating"
          name="rating"
          type="number"
          min={1}
          max={5}
          step={1}
          defaultValue={5}
          required
          className="h-11"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-text">Your review</Label>
        <Textarea
          id="review-text"
          name="text"
          required
          maxLength={REVIEW_LIMITS.text}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-website">Your website (optional)</Label>
        <Input
          id="review-website"
          name="website"
          type="text"
          inputMode="url"
          placeholder="https://"
          maxLength={REVIEW_LIMITS.website}
          className="h-11"
        />
      </div>
      {error !== undefined && !sending && <ErrorNotice error={error} />}
      <Button type="submit" className="h-11" disabled={sending}>
        {sending ? "Sending…" : "Post review"}
      </Button>
    </form>
  );
}
