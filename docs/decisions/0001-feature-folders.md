# 0001. Group code by feature, with one public door per feature

Status: Accepted
Date: 2026-12-02

## Context

By chapter 7 the shop had about 50 files in a flat `components/` and 35 in `lib/`. Changing the cart meant opening files in three folders, and nothing said which of them other code was allowed to use. Any file could import any other, so renaming a helper could break a page far away.

## Decision

- Feature code lives in `features/<name>/`: `cart`, `checkout`, `products`, `reviews`, `wishlist`, `search`, `seller`, `account`, `home`. Each folder is flat, so a `../` import always means "leaving the feature".
- Every feature has **one public door**: `index.ts`, which holds only browser-safe code. A feature that also has code for the server (cookies, request headers, `next/root-params`) adds a second door, `server.ts`.
- Everything else imports `@/features/<name>` or `@/features/<name>/server`, never a file inside. ESLint fails on a deep import, on a deep `import()`, and on `../` inside a feature (`eslint.config.mjs`).
- Shared code stays outside: `components/ui` (shadcn), the page shell and i18n in `components/` and `lib/i18n` (every feature needs them, so they are the ground the features stand on, not a feature), and the fake API and helpers in `lib/`. Pages in `app/` are thin routes that put features together.
- Dependencies go one way and never in a circle: checkout depends on cart; products on cart and wishlist; search and home on products; reviews on account.

## Why two doors

A barrel file pulls in everything it re-exports. When we added `ProductDetails` (a Server Component that reads the language with `next/root-params`) to `features/products/index.ts`, the build failed: the search box, a Client Component, imports `ProductList` from the same barrel, so the server-only code was dragged into the browser bundle. Splitting `server.ts` from `index.ts` makes that mistake hard to make: a Client Component has no reason to import `/server`, and the build fails if it does.

## Consequences

- A folder can be reorganised, renamed or split without touching the rest of the app.
- A feature is easy to hand to one team (lesson ARC-17, code ownership) and easy to read in one sitting.
- One more file per feature to keep in step. Names are exported one by one, never with `export *`, so tree-shaking still works. The size of `.next/static/chunks` did not grow (884 KB before, 811 KB after the move).
- A feature that needs another's internals has to ask for a new export. That friction is the point.

## Alternatives rejected

- **Flat folders and a naming rule.** Nothing enforces it, so it fades.
- **One barrel per feature holding client and server code.** It broke the build, as above.
- **A monorepo with a package per feature.** Too heavy for one app (lesson ARC-04).
- **A boundaries plugin for ESLint.** `no-restricted-imports` already does the job with no new dependency.
