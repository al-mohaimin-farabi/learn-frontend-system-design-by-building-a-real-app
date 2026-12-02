# reviews

## What it owns

The reviews on a product page: the list, "Load more" (a cursor, not page numbers), and the form for writing one. Review text and links are written by visitors, so they are treated as untrusted: text is shown as text, and a website link is checked twice (`safe-url.ts`), when it is saved and again when it is shown. The rules for a valid review (`review-input.ts`) are written once and used by both the form and the API route.

Posting needs a logged-in person and a CSRF token, which come from the `account` feature.

## Public API

`index.ts`:

| Export           | What it is                                              |
| ---------------- | ------------------------------------------------------- |
| `ReviewsSection` | List, "Load more" and the form, for one product         |

`server.ts` (route handlers only):

| Export             | What it is                                                         |
| ------------------ | ------------------------------------------------------------------ |
| `parseReviewInput` | Checks and cleans a review sent to `POST /api/products/[id]/reviews` |

## Must not import

- `products`, `cart`, `checkout`. A review does not need them.
- Any file inside another feature. It uses `@/features/account` for the session and the CSRF header.

## How to test it by hand

1. Open a product page. The first reviews are there. Press "Load more" until none are left.
2. Logged out, the form is replaced by a link to log in.
3. Log in at `/login` (`sam@cartwheel.test`, `cartwheel123`) and come back. Write a review: it appears at the top.
4. Put `javascript:alert(1)` in the website field and send. The server answers that the address must start with http:// or https://, and nothing is saved.
5. Add `?fail=100` to the address and press "Load more". A friendly error appears with a retry.
