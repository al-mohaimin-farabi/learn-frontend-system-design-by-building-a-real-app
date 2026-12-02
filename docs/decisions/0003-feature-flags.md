# 0003. Feature flags are decided on the server, per visitor

Status: Accepted
Date: 2026-12-02

## Context

We want to ship a new checkout to 10% of visitors, watch it, widen it, and switch it off quickly if it misbehaves. Most of the shop is built ahead of time and cached, so a flag read in the browser would show the old checkout first and swap it a moment later.

## Decision

- Rules live in `config/flags.json`: `{ "newCheckout": { "enabled": false, "rolloutPercent": 0 } }`. `enabled` is the kill switch; `rolloutPercent` (0 to 100) only matters while it is on.
- An environment variable wins over the file: `FLAG_NEW_CHECKOUT` is `on`, `off` or a number from 0 to 100. A bad value is logged and ignored, so a typo never turns a feature on for everyone. It is documented in `.env.example`.
- `isEnabled(flag, visitorId)` in `lib/flags.ts` (server-only) answers the question. The visitor's bucket is `sha256("<flag>:<visitorId>")`, first four bytes, modulo 100. A visitor is in when their bucket is below the percentage. The same visitor always lands in the same bucket, and raising 10% to 20% keeps the first group in.
- The visitor id is a random UUID in the `cartwheel_visitor` cookie (HttpOnly, one year), handed out by `proxy.ts` on the first request. The proxy also adds it to that same request, so the very first page already sees it. With no id, a visitor is not in a rollout.
- `app/[lang]/checkout/page.tsx` chooses the checkout on the server inside a `<Suspense>` boundary. Reading the cookie makes only that part per-visitor; the rest of the page stays prebuilt. The page marks the choice with `data-checkout="classic"` or `data-checkout="single-page"`.
- Both checkouts share `useCheckout`, the state machine, the payment form and the order summary, so the new one differs only in layout.
- `?flag.newCheckout=on|off` picks a version for testing. It is honoured when `NODE_ENV` is not `production`, or when `ALLOW_FLAG_OVERRIDES=true`. Anyone can type it, so a real shop leaves it off.

## Consequences

- No flicker, no extra request, and no flag code in the browser bundle.
- `config/flags.json` is bundled at build time, so editing it needs a rebuild (the dev server reloads at once). To change a flag on a live site without a release, set the environment variable and restart.
- A response that sets the cookie carries `Cache-Control: private, no-store`, so a shared cache can never hand one visitor id to everybody. Only a visitor's first request is affected.
- The visitor id identifies a browser, not a person, and holds no personal data. Some regions still treat it as a cookie that needs a notice.
- A flag that is never removed is debt. When the rollout reaches 100% and stays there, delete the flag and the old checkout.

## Alternatives rejected

- **Read the flag in the browser.** Flicker, and both versions in the bundle.
- **A random choice on every request.** A refresh could change the checkout under the visitor's hands.
- **A flag service** (LaunchDarkly, GrowthBook and similar). The right answer with many flags and targeting rules. For one flag it adds an account and a dependency.
