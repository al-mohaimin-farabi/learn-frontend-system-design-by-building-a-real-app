# Cartwheel: Learn Frontend System Design by Building a Real App

**Build a real online shop from an empty starter to a production-ready app, one concept at a time.**

Cartwheel is the hands-on companion to the **[Frontend System Design Lab](https://frontend-system-design-lab.vercel.app/)**, a free website with a short lesson for every concept (rendering, performance, state, networking, caching, security, accessibility and more). The lessons explain the idea with a live demo. This repository is where you **practice it on a real app**.

- Read the lessons: **https://frontend-system-design-lab.vercel.app/**
- Every Cartwheel step is linked from the lesson that teaches it, and every lesson names the step where you build it.

> **Status.** The starter and all nine chapters are built.

---

## What you will build

**Cartwheel** is a small online shop. It works from the first minute, but the starter is built the naive way, on purpose, so every chapter has something real to fix. There is no database: the shop has a **built-in fake API** that runs with the app.

| Page | What it is | Ready from |
|---|---|---|
| `/` | Home page with a hero image and a sale banner. From chapter 8 its sections (hero, featured products, categories) are listed in `config/home.json` | `00-starter` |
| `/products` | The product list. From chapter 3 the category and sort live in the address; from chapter 7 each card has a quick view | `00-starter` |
| `/products/[id]` | A product page with photo, details, "Add to cart", a wishlist heart, a live stock count and reviews | `00-starter` |
| `/cart` | The cart. It is saved, and synced across tabs, from chapter 3 | `00-starter` |
| `/checkout` | A checkout with a payment form. A state machine from chapter 3, keyboard friendly from chapter 7. From chapter 8 a feature flag can switch visitors to a single-page version | `02-performance` |
| `/seller` | A seller inventory table with 10,000 rows | `02-performance` |
| `/search` | Search as you type | `04-networking` |
| `/offline` | The page the service worker shows when you open a page it has not saved | `05-caching` |
| `/login` and `/account` | Log in with the practice account and change your email | `06-security` |

From chapter 7 every page lives under its language: `/en/...`, `/es/...` and `/ar/...` (English, Spanish and right-to-left Arabic). A bare address such as `/products` redirects to your language.

## The chapters

Each chapter is a **Git branch** holding the finished code. Each step is **one commit**, and its message starts with the step number (for example `3.4 Checkout steps as a simple state machine`). Every step has a "How to check it works" list that uses your browser's DevTools.

| Branch | Chapter | You build | Steps |
|---|---|---|---|
| `00-starter` | Starting point | A Next.js app with UI components, fake product data and simple pages | |
| `01-rendering` | Rendering | A static product list, product pages that refresh every minute, streaming reviews, a small client button and a hydration fix | 1.1 to 1.5 |
| `02-performance` | Performance | A prioritized hero and optimized images, no layout jumps, `next/font`, a 10,000-row seller table, checkout code loaded on demand and filters that stay responsive | 2.1 to 2.5 |
| `03-state` | State management | A cart that survives refresh (Zustand) and syncs across tabs, filters and sorting in the URL, a checkout state machine and an optimistic wishlist | 3.1 to 3.5 |
| `04-networking` | Networking | Search-as-you-type with debounce and cancel, "Load more" reviews with a cursor, live stock over Server-Sent Events, a fetch helper with timeouts and retries, and friendly error and offline states | 4.1 to 4.5 |
| `05-caching` | Caching | Correct cache headers, an installable app, an offline catalog with a service worker, an offline wishlist that syncs when you are back online and a "new version available" prompt | 5.1 to 5.5 |
| `06-security` | Security | Safe user reviews, a login with an HttpOnly session cookie, CSRF protection, security headers with a Content Security Policy and secrets kept out of the browser | 6.1 to 6.5 |
| `07-accessibility-i18n` | Accessibility and i18n | A skip link and landmarks, a keyboard-friendly checkout with accessible errors, an accessible quick-view dialog, English, Spanish and Arabic with correct formats and plurals, and a right-to-left layout | 7.1 to 7.5 |
| `08-architecture` | Architecture | Feature folders guarded by a lint rule, theme tokens with light, dark and system themes, a feature flag for a new checkout, a home page built from a config file, and decision records with a README for every feature | 8.1 to 8.5 |
| `09-observability` | Observability, testing and delivery | Error boundaries that report to an API route, Web Vitals and a stats page, unit tests for cart pricing, an end-to-end checkout test with Playwright and GitHub Actions CI | 9.1 to 9.5 |

Each chapter continues from where the previous one ended.

## Get started

You need **Node.js** (an LTS version), **pnpm**, **Git** and a code editor such as VS Code. You should know basic HTML, CSS, JavaScript and React (components, props, `useState`). You do **not** need any backend knowledge.

```bash
# 1. Get the code
git clone https://github.com/al-mohaimin-farabi/learn-frontend-system-design-by-building-a-real-app.git cartwheel
cd cartwheel

# 2. Start from the beginning, on your own branch
git switch 00-starter
git switch -c my-cartwheel

# 3. Install and run
pnpm install
cp .env.example .env.local   # chapter 6 and later: a fake payment key; chapter 8: feature flag settings; chapter 9: the error list. Kept out of Git
pnpm dev                     # then open http://localhost:3000
```

**Stuck, or want to skip ahead?**

```bash
git switch 02-performance               # the finished code at the end of chapter 2
git diff 01-rendering 02-performance    # everything chapter 2 changed
git log --oneline 02-performance        # one commit per step
git show <commit>                       # exactly what one step changed
```

> Save your work before switching branches: `git add -A && git commit -m "my progress"`.

> **Chapters 5 and later need a production build to try the service worker.** It is switched off in `pnpm dev`, because saved copies would hide your edits. Run `pnpm build` and then `pnpm start`.

## Practice tools

- **Slow or broken network.** Add `?delay=2000` to a request, or `?fail=50` to make half the requests fail. The shop's own requests pass these along from the page address.
- **Practice account.** Log in at `/login` with `sam@cartwheel.test` and the password `cartwheel123`. It is fake. Nothing here is a real account.
- **Practice card.** At checkout any number works. `4000 0000 0000 0002` is always declined.
- **A forged request (chapter 6).** Open `attacks/csrf-form.html` in the same browser while you are logged in. Cartwheel must refuse it.
- **Secrets check (chapter 6).** After `pnpm build`, run `pnpm check:secrets`. It searches the built JavaScript for server-side secrets.
- **Accessibility (chapter 7).** Press Tab once on any page: a "Skip to main content" link appears. Switch language with the links in the header.
- **Theme (chapter 8).** Use the sun and moon button in the header to pick System, Light or Dark. The choice is remembered, and the page never flashes the wrong theme. After editing colours, run `pnpm check:colors`: it fails if a colour is written by hand instead of using a token from `app/globals.css`.
- **Feature flag (chapter 8).** The rules are in `config/flags.json`. Open `/en/checkout?flag.newCheckout=on` or `?flag.newCheckout=off` to see each checkout (the address only works in development, or when `ALLOW_FLAG_OVERRIDES=true` is set, which the `.env.local` you copied from `.env.example` does). To try a rollout, set `FLAG_NEW_CHECKOUT=25` (a number from 0 to 100, or `on` or `off`) and restart: about a quarter of visitors, chosen by a visitor cookie, get the new checkout. In the page source, `data-checkout="classic"` or `"single-page"` says which one was sent.
- **Test error button (chapter 9).** Open `/en/debug` (footer link "Debug") and press one of the three buttons: it crashes the page while drawing, throws in a click, or rejects a promise. The server's terminal logs a `client-error` line with the page and the error. While developing, `/api/errors` lists the last 50 (on a production server set `ALLOW_DEBUG_ENDPOINTS=true`).
- **Stats page (chapter 9).** Visit a few pages, then open `/en/stats` (footer link "Stats"): the 75th percentile of LCP, INP and CLS overall, by page and by device. INP and CLS are final only when you leave a page, so switch tabs first. The numbers live in the server's memory and are gone after a restart. `/api/vitals` has the same numbers as JSON.
- **Config-driven home page (chapter 8).** Reorder, remove or add sections by editing `config/home.json`, then reload (after `pnpm build` if you run the production build). A section type that does not exist is skipped and logged in the terminal; the page still works.

## How the code is organised

From chapter 8 the code is grouped by feature:

```
app/          Pages and API routes: thin, they only put features together
features/     One folder per feature: cart, checkout, products, reviews, wishlist,
              search, seller, account, home, monitoring. Each has a README and a public entry
              (index.ts, and server.ts for code that only runs on the server)
components/   Shared pieces: shadcn/ui in components/ui, the header, language and theme menus
lib/          Shared helpers: the fake API, formatting, translations, feature flags, pricing
config/       Settings you edit by hand: flags.json and home.json
docs/         Decision records: why the code is built this way
```

Other code may only import from a feature's public entry, such as `@/features/cart`. `pnpm lint` fails on anything that reaches inside a feature folder. Read `docs/decisions/` for the reasons.

## The fake API

There is no database. These routes live in `app/api/`:

`/api/products`, `/api/products/[id]`, `/api/products/[id]/reviews` (GET and POST), `/api/products/[id]/stock` (live stream), `/api/search`, `/api/promo`, `/api/checkout`, `/api/wishlist`, `/api/wishlist/[id]`, `/api/login`, `/api/logout`, `/api/me`, `/api/account/email`, `/api/errors` (browsers report crashes here; chapter 9) and `/api/vitals` (browsers report Web Vitals here; chapter 9).

Products and reviews are read from the JSON files in `data/`. Things people create while the app runs (reviews, wishlist hearts, sessions) are kept in memory and disappear when the server restarts.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the app for development |
| `pnpm build` | Builds the app for production |
| `pnpm start` | Runs the production build |
| `pnpm lint` | Checks the code with ESLint |
| `pnpm typecheck` | Regenerates the route types and checks TypeScript |
| `pnpm test` | Runs the unit tests once with Vitest (chapter 9) |
| `pnpm test:watch` | Runs the unit tests again every time you save |
| `pnpm test:e2e` | Builds and starts the shop, then runs the Playwright end-to-end tests in Chromium (chapter 9). The first time: `pnpm exec playwright install chromium`. `pnpm test:e2e:ui` opens the interactive runner |
| `pnpm format` | Formats everything with Prettier |
| `pnpm check:secrets` | Searches the built JavaScript for secrets (chapter 6) |
| `pnpm check:colors` | Searches the code for colours written by hand instead of theme tokens (chapter 8) |

## How CI works

From chapter 9, `.github/workflows/ci.yml` checks every pull request and every push to `main`. Two jobs run:

1. **`checks`**: `pnpm install --frozen-lockfile`, then `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`, then `pnpm check:secrets` and `pnpm check:colors` (both read the build).
2. **`e2e`**: starts after `checks` passes, installs Chromium, runs `pnpm test:e2e` and uploads the Playwright report (with traces of any retried test) as an artifact.

The workflow only calls the scripts above, so anything that fails in CI fails the same way on your machine. It needs Node 22 and the pnpm version in `package.json`. To make the green check count, turn on branch protection for `main` and require the `checks` and `e2e` jobs. Read `docs/decisions/0008-ci.md` for the reasons.

## Built with

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, next-themes, Vitest, Playwright, GitHub Actions, pnpm.

## Feedback

Found a mistake, or a step that is unclear? Please [open an issue](https://github.com/al-mohaimin-farabi/learn-frontend-system-design-by-building-a-real-app/issues). The matching lesson is on the [Frontend System Design Lab](https://frontend-system-design-lab.vercel.app/).

## License

To be decided before the first stable release. Until a license is added, all rights are reserved.
