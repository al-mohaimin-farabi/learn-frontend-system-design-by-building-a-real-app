# Cartwheel: Learn Frontend System Design by Building a Real App

**Build a real online shop from an empty starter to a production-ready app, one concept at a time.**

> 🚧 **Coming soon.** This is the hands-on companion to [Frontend System Design Lab](https://github.com/al-mohaimin-farabi/frontend-system-design-lab). The starter and chapters 1 to 6 are built. Chapters 7 to 9 are still being written.

---

## What you'll build

**Cartwheel** is a small online shop. It works from the first minute, but the starter is built the naive way, on purpose, so every chapter has something real to fix.

| Page | What it is | Ready from |
|---|---|---|
| `/` | Home page with a hero image and a promo banner | `00-starter` |
| `/products` | The product list. From chapter 3 the category and sort live in the address, so you can share them | `00-starter` |
| `/products/[id]` | A product page with a photo, details, "Add to cart" and slow reviews. Chapter 3 adds a wishlist heart | `00-starter` |
| `/cart` | The cart. In the starter it lives in memory; chapter 3 saves it and syncs it across tabs | `00-starter` |
| `/checkout` | A checkout with a payment form. Chapter 3 turns it into a state machine | `02-performance` |
| `/seller` | A seller inventory table with 10,000 rows | `02-performance` |
| `/search` | Search as you type. A placeholder on the earlier branches | `04-networking` |
| `/offline` | The page the service worker shows when you open a page it has not saved | `05-caching` |
| `/login` | Log in with the practice account | `06-security` |
| `/account` | Your account, where you can change your email | `06-security` |

There is no database. The shop has a **built-in fake API** (`/api/products`, `/api/products/[id]`, `/api/products/[id]/reviews`, `/api/products/[id]/stock`, `/api/search`, `/api/promo`, `/api/checkout`, `/api/wishlist`, `/api/wishlist/[id]`, `/api/login`, `/api/logout`, `/api/me` and `/api/account/email`). Add `?delay=2000` to a request to make it slow, or `?fail=50` to make it fail half the time, so you can practise on a bad network. The card `4000 0000 0000 0002` is always declined at checkout.

You start from the starter and improve it chapter by chapter, the same way real apps grow.

## How it works

- **9 chapters**, one for each topic in the lessons. Each chapter continues from where the previous one ended.
- **Every chapter is a Git branch** holding the finished code for that chapter.
- **Every step is one commit**, so you can see exactly what changed. The commit message starts with the step number, like `2.3 A virtualized 10,000-row seller inventory`.
- **Every step has a "How to check it works" list** using your browser's DevTools.
- **The theory for every step** is in the lessons. This repo is where you practice.

## Chapters

Chapters 1 to 6 are finished. The other branches are created as each chapter is written.

| Branch | Chapter | You'll build |
|---|---|---|
| `00-starter` | Starting point | A Next.js app with UI components, fake product data and simple pages |
| `01-rendering` | Rendering | A static product list, product pages that refresh every minute, streaming reviews, a small client button and a hydration fix (steps 1.1 to 1.5) |
| `02-performance` | Performance | A prioritized hero and optimized images, no layout jumps, `next/font`, a 10,000-row seller table, checkout code loaded on demand and filters that stay responsive (steps 2.1 to 2.5) |
| `03-state` | State Management | A cart that survives refresh (Zustand), syncs across tabs, filters and sorting in the URL, a checkout state machine and an optimistic wishlist (steps 3.1 to 3.5) |
| `04-networking` | Networking | Search-as-you-type with debounce and cancel, "Load more" reviews with a cursor, a live stock count over Server-Sent Events, a fetch helper with timeouts and retries, and friendly error and offline states (steps 4.1 to 4.5) |
| `05-caching` | Caching | Correct cache headers, an installable app, an offline catalog with a service worker, an offline wishlist that syncs when you are back online and a "new version available" prompt (steps 5.1 to 5.5) |
| `06-security` | Security | Safe user reviews, a login with an HttpOnly session cookie, CSRF protection, security headers with a Content Security Policy and secrets kept out of the browser (steps 6.1 to 6.5) |
| `07-accessibility-i18n` | Accessibility & i18n | A keyboard-friendly checkout, accessible dialogs, 3 languages incl. right-to-left |
| `08-architecture` | Architecture | Feature folders, theming, feature flags |
| `09-observability` | Observability, Testing & Delivery | Error reporting, performance tracking, tests and CI |

## How to use it

```bash
# 1. Get the code
git clone https://github.com/al-mohaimin-farabi/learn-frontend-system-design-by-building-a-real-app.git cartwheel
cd cartwheel

# 2. Start from the beginning, on your own branch
git switch 00-starter
git switch -c my-cartwheel

# 3. Install and run
pnpm install
cp .env.example .env.local   # chapter 6 and later: a fake payment key, kept out of Git
pnpm dev        # then open http://localhost:3000
```

**Stuck, or want to skip ahead?**

```bash
git switch 02-performance               # the finished code at the end of chapter 2
git diff 01-rendering 02-performance    # everything chapter 2 changed
git log --oneline 02-performance        # one commit per step
git show <commit>                       # exactly what one step changed
```

> **Chapter 5 and later need a production build.** The service worker is switched off in `pnpm dev`, because saved copies would hide your edits. To try it, run `pnpm build` and then `pnpm start`.

> **Chapter 6 practice.** Log in at `/login` with `sam@cartwheel.test` and the password `cartwheel123`. To try a forged request, open `attacks/csrf-form.html` in the same browser while you are logged in: Cartwheel must refuse it. After `pnpm build`, run `pnpm check:secrets` to search the built JavaScript for secrets.

> 💡 Save your work before switching branches: `git add -A && git commit -m "my progress"`

## What you need

- **Node.js** (LTS version), **pnpm**, **Git** and a code editor such as **VS Code**
- Basic **HTML, CSS, JavaScript** and **React** (components, props, `useState`)
- **No backend knowledge.** Cartwheel has a built-in fake API that runs with the app

## License

To be decided before the first public release.
