# 0005. Errors are reported by the browser, validated by the server

Status: Accepted
Date: 2026-12-02

## Context

An error in a visitor's browser never reaches our server on its own. Without a report we learn about a crash from an angry email, with no page, no stack and no idea how many people saw it. Reporting has three awkward parts: some errors happen while the page is being closed, an anonymous endpoint is open to anyone on the internet, and a broken page must never make things worse by reporting in a loop.

## Decision

- **Three places catch errors.** `app/[lang]/error.tsx` (a page crashed while drawing), `app/global-error.tsx` (the root layout crashed; it brings its own `<html>`, and its text is English only because the translations are gone with the layout) and two `window` listeners, `error` and `unhandledrejection` (a click handler threw, a promise was never handled; no error boundary can see these). The listeners are installed once, in `ErrorListeners`, mounted in the root layout. Next 16 names the recovery prop `retry`, not `reset`.
- **One reporter**, `reportError(thrown, kind)` in `features/monitoring`. It sends `{ kind, message, stack, digest?, page, userAgent, timestamp }` with `navigator.sendBeacon`, which the browser finishes even after the tab closes. Without sendBeacon it falls back to `fetch` with `keepalive`. `kind` is `render`, `event` or `promise`.
- **The reporter limits itself**: at most 10 reports per page load and never the same error twice, so an error in a timer cannot flood the server.
- **`POST /api/errors` trusts nothing.** It checks, in this order: the `Origin` header is our own site (403), at most 30 reports a minute for the whole route (429), the body is at most 16,000 characters (413), it is JSON with a valid `kind`, `message`, `page` and `timestamp` (400). Every text is cut to a fixed length. Then it logs `log("error", "client-error", message, { kind, page, digest, userAgent, timestamp, stack })` and keeps the last 50 in memory. It answers `204`.
- **No CSRF token.** `sendBeacon` cannot set headers, so the `X-CSRF-Token` of chapter 6 cannot be sent. It is also not needed: the route changes nothing for any person, and nobody is logged in. The browser's `Origin` check (`lib/same-origin.ts`, the same rule `features/account/csrf.ts` uses) is what stops another website's page from posting here.
- **`GET /api/errors`** lists the stored reports for debugging. A stack trace is an internal detail, so it answers 404 on a production server unless `ALLOW_DEBUG_ENDPOINTS=true`.
- **`/en/debug`** has a button for each kind, so the check "throw a test error; it is logged with page and context" needs no code edit. It is harmless on a real site: each button only sends one small report.

## Consequences

- Every crash arrives with the page it happened on and the browser it happened in, as one JSON log line that can be searched.
- The list is in the server's memory: a restart empties it, and each server process has its own. It is a teaching tool. A real shop sends reports to an error tracker (lesson OBS-02) that groups them, counts them and un-minifies the stacks (OBS-18).
- A server-component error reaches the browser with a generic message and a `digest`. The digest matches the real message in the server's own log, so the two lines belong together.
- The rate limit is one counter for everyone, not one per visitor. A single noisy browser can use the whole minute. Per-visitor limits belong at the edge (a CDN or proxy).
- `curl` can still send anything with a forged `Origin`. That is why the data is validated, cut and capped, and not trusted.
- The page address is sent with its query string, which can hold personal data in a real shop. Filter it before reporting there.

## Alternatives rejected

- **Only `error.tsx`.** It never sees an error in a click handler or a promise, which are the common ones.
- **`fetch` without `keepalive`.** The request is cancelled when the visitor leaves the page.
- **A CSRF token on the beacon.** Impossible with `sendBeacon`, and it protects nothing here.
- **Sentry from day one.** The right tool for a real product, but it hides what a report is. Chapter 9 builds the small version first so the idea is visible; OBS-02 shows what the service adds.
