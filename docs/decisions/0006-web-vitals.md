# 0006. Web Vitals come from real visitors, and we read the 75th percentile

Status: Accepted
Date: 2026-12-02

## Context

A Lighthouse score is one test on one machine. It does not tell us how the shop feels to a person on a cheap phone and a weak network. Real-user data does, but an average hides the problem (a few very fast visits pull it down) and a maximum exaggerates it (one terrible visit).

## Decision

- **`WebVitalsReporter`** (mounted once in the root layout) calls `useReportWebVitals` from `next/web-vitals` and sends each metric with `sendBeacon` to `POST /api/vitals`: `{ name, value, rating, id, page, navigationType, device }`. The callback is declared outside the component, because the hook must receive the same function every time or it reports again on every render. Next.js's own timings (hydration, render) are not Web Vitals and are dropped in the browser.
- **`device` is a coarse bucket from the window width** (`mobile` under 640 px, `tablet` under 1024 px, otherwise `desktop`: Tailwind's `sm` and `lg`). It is enough to find a slow group and identifies nobody. `navigator.connection` is not used: only Chromium has it, and a network is not a device.
- **`page` is the path without the query string**, so `?delay=2000` does not split one page into many. The stats page also drops the language, so `/en/cart` and `/es/cart` are one page.
- **The route validates**: `name` is `LCP`, `INP`, `CLS`, `FCP` or `TTFB`; `value` is a finite number from 0 to 1,000,000; `rating` and `device` are from fixed lists; texts are cut to a size. It uses the same Origin, rate-limit (300 a minute) and size (2,000 characters) checks as `/api/errors` (decision 0005).
- **Storage is the last 2,000 reports in the server's memory.** `GET /api/vitals` answers the p75 of every metric overall, by page (the 10 busiest) and by device.
- **The stats page**, `/en/stats`, draws LCP, INP and CLS as tables. It is drawn for each request (`await connection()` inside `<Suspense>`), because the numbers change with every visit; the title and explanation around it are still built ahead of time.
- **A rating is written out, not only coloured.** Good, needs improvement and poor use three tokens in `app/globals.css` (`--rating-good`, `--rating-needs-improvement`, `--rating-poor`), each with a light and a dark value. The rating of a row comes from its p75 and Google's limits (LCP 2.5 s and 4 s, INP 200 ms and 500 ms, CLS 0.1 and 0.25), not from the rating the browser attached to one visit.
- **`percentile()`** lives in `lib/percentile.ts` ("nearest rank", empty list gives `undefined`) and is unit tested in step 9.3.

## Consequences

- The stats page answers "is the slowest quarter of our visitors having a good time?" and "which page or device is the problem?" without any tool outside the app.
- Everything is in memory: a restart empties it and each server process has its own numbers. A real shop stores metrics in a database or an analytics service (lessons OBS-04 and OBS-20) and keeps them for weeks.
- With few visits a p75 is noisy. The page shows how many reports each number is made of, so a reader can tell 3 visits from 3,000.
- INP and CLS are only final when the visitor leaves the page, so they arrive when the tab is hidden or closed. This is why the report uses `sendBeacon`.
- Anyone can post invented numbers (the route checks their shape, not their honesty). Real systems accept this noise and look at the shape of the whole distribution.

## Alternatives rejected

- **Average instead of p75.** Hides the slow quarter of visits, which is who we are trying to help.
- **A chart library.** Three small tables say the same, work with a screen reader and cost no JavaScript.
- **A third-party analytics script.** The right choice once someone owns the dashboard; it hides how the numbers are made, and adds an outside request to every page.
