"use client";

import { useState } from "react";

import { ErrorNotice } from "@/components/error-notice";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Review } from "@/lib/fake-api";
import { fetchJson } from "@/lib/fetch-json";
import { fill, formatCount } from "@/lib/i18n/message";
import { REVIEW_LIMITS } from "@/lib/review-input";
import { csrfHeaders, useSessionStore } from "@/lib/session-store";

// The rating scale lives here once. The list reads it too, to write "4 out of 5".
export const RATING_SCALE = { min: 1, max: 5 };

// A form to write a review. What is typed here is never trusted: the server checks it
// again, and the page draws it as plain text, so a "script" in a review is only words.
export function ReviewForm({
  productId,
  onAdded,
}: {
  productId: string;
  onAdded: (review: Review) => void;
}) {
  const dictionary = useDictionary().reviews;
  const locale = useLocale();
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
        {/* The whole sentence is the link. Splitting a sentence around a link breaks in
            languages that order the words differently. */}
        <LocalizedLink href="/login" className="underline underline-offset-4">
          {dictionary.loginToReview}
        </LocalizedLink>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-3">
      <h3 className="font-medium">
        {fill(dictionary.form.heading, { name: user.name })}
      </h3>
      <div className="space-y-1">
        <Label htmlFor="review-rating">
          {fill(dictionary.form.rating, {
            min: formatCount(locale, RATING_SCALE.min),
            max: formatCount(locale, RATING_SCALE.max),
          })}
        </Label>
        <Input
          id="review-rating"
          name="rating"
          type="number"
          min={RATING_SCALE.min}
          max={RATING_SCALE.max}
          step={1}
          defaultValue={RATING_SCALE.max}
          required
          className="h-11"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-text">{dictionary.form.text}</Label>
        <Textarea
          id="review-text"
          name="text"
          required
          maxLength={REVIEW_LIMITS.text}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="review-website">{dictionary.form.website}</Label>
        <Input
          id="review-website"
          name="website"
          type="text"
          dir="ltr"
          inputMode="url"
          placeholder={dictionary.form.websitePlaceholder}
          maxLength={REVIEW_LIMITS.website}
          className="h-11"
        />
      </div>
      {/* ErrorNotice translates failures by their kind. A message the server itself sends
          for a rejected review (a 400) is still English: it is not a UI string. A real app
          would send an error code and translate it here. */}
      {error !== undefined && !sending && <ErrorNotice error={error} />}
      <Button type="submit" className="h-11" disabled={sending}>
        {sending ? dictionary.form.sending : dictionary.form.send}
      </Button>
    </form>
  );
}
