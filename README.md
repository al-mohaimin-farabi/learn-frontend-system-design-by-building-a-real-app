# Cartwheel: Learn Frontend System Design by Building a Real App

**Build a real online shop from an empty starter to a production-ready app, one concept at a time.**

> 🚧 **Coming soon.** This is the hands-on companion to [Frontend System Design Lab](https://github.com/al-mohaimin-farabi/frontend-system-design-lab). The starter and the first chapter are being built.

---

## What you'll build

**Cartwheel** is an online shop with:

- a product list, product pages and search
- a cart and a checkout
- a seller dashboard

You start from a simple starter and improve it chapter by chapter, the same way real apps grow.

## How it works

- **9 chapters**, one for each topic in the lessons. Each chapter continues from where the previous one ended.
- **Every chapter is a Git branch** holding the finished code for that chapter.
- **Every step is one commit**, so you can see exactly what changed.
- **Every step has a "How to check it works" list** using your browser's DevTools.
- **The theory for every step** is in the lessons. This repo is where you practice.

## Chapters

| Branch | Chapter | You'll build |
|---|---|---|
| `00-starter` | Starting point | A Next.js app with UI components, fake product data and simple pages |
| `01-rendering` | Rendering | Fast, search-friendly product pages and streaming reviews |
| `02-performance` | Performance | Optimized images and fonts, no layout jumps, a 10,000-row seller table |
| `03-state` | State Management | A cart that survives refresh and syncs across tabs, shareable filters |
| `04-networking` | Networking | Search-as-you-type, live stock counts, retries and timeouts |
| `05-caching` | Caching | An installable app that works offline |
| `06-security` | Security | Safe user reviews, secure login, security headers |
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
pnpm dev
```

**Stuck, or want to skip ahead?**

```bash
git switch 02-performance               # the finished code at the end of chapter 2
git diff 01-rendering 02-performance    # everything chapter 2 changed
```

> 💡 Save your work before switching branches: `git add -A && git commit -m "my progress"`

## What you need

- **Node.js** (LTS version), **pnpm**, **Git** and a code editor such as **VS Code**
- Basic **HTML, CSS, JavaScript** and **React** (components, props, `useState`)
- **No backend knowledge.** Cartwheel has a built-in fake API that runs with the app

## License

To be decided before the first public release.
