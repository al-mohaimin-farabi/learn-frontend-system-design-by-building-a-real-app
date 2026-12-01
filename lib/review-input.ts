import { toSafeUrl } from "@/lib/safe-url";

export const REVIEW_LIMITS = { author: 40, text: 1000, website: 200 };

export type ReviewInput = {
  author: string;
  rating: number;
  text: string;
  website?: string;
};

type ParseResult =
  { ok: true; value: ReviewInput } | { ok: false; error: string };

// The body comes from the network, so it may be missing, not JSON, or the wrong type.
// Everything is checked here, once, before it is saved. The same rules are shown to
// the visitor in the form, but the form is only a courtesy: anyone can skip it.
export function parseReviewInput(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "Send the review as JSON." };
  }
  const { author, rating, text, website } = body as Record<string, unknown>;

  const cleanAuthor = typeof author === "string" ? author.trim() : "";
  if (!cleanAuthor || cleanAuthor.length > REVIEW_LIMITS.author) {
    return {
      ok: false,
      error: `The name must be 1 to ${REVIEW_LIMITS.author} characters.`,
    };
  }

  const cleanText = typeof text === "string" ? text.trim() : "";
  if (!cleanText || cleanText.length > REVIEW_LIMITS.text) {
    return {
      ok: false,
      error: `The review must be 1 to ${REVIEW_LIMITS.text} characters.`,
    };
  }

  if (
    !Number.isInteger(rating) ||
    (rating as number) < 1 ||
    (rating as number) > 5
  ) {
    return {
      ok: false,
      error: "The rating must be a whole number from 1 to 5.",
    };
  }

  // The website is optional. If one was typed, it has to be a real web address.
  let cleanWebsite: string | undefined;
  if (typeof website === "string" && website.trim() !== "") {
    cleanWebsite = toSafeUrl(website);
    if (!cleanWebsite || cleanWebsite.length > REVIEW_LIMITS.website) {
      return {
        ok: false,
        error:
          "The website must be a web address starting with http:// or https://.",
      };
    }
  }

  return {
    ok: true,
    value: {
      author: cleanAuthor,
      rating: rating as number,
      text: cleanText,
      website: cleanWebsite,
    },
  };
}
