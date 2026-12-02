# 0007. Unit tests for logic, end-to-end tests for the money path

Status: Accepted
Date: 2026-12-02

## Context

Two kinds of bugs cost us money: a wrong number (a total that is a cent off, a discount rounded the wrong way) and a broken path (a button that does nothing, a form that never submits). A single kind of test catches only one of them cheaply.

## Decision

- **Unit tests (Vitest, `pnpm test`)** cover pure logic: `lib/pricing.ts`, `lib/percentile.ts`, the feature-flag bucket in `lib/flags.ts` and the report validators in `features/monitoring`. They sit next to the code (`*.test.ts`), run in Node with no browser, and finish in under a second. `vitest.config.mts` includes only `app`, `components`, `features` and `lib`, so it never picks up `e2e/` or `node_modules`.
- **End-to-end tests (Playwright, `pnpm test:e2e`)** cover the paths that matter most, driven like a shopper: find a product, add it, open the cart, check out with the practice card, see the thank-you page, and see an announced error for the declined card. The same two tests run against both checkouts behind the feature flag. A second file checks that a crash on `/en/debug` shows the fallback and that the browser's report really reaches `/api/errors`.
- **E2E runs on the production build** (`next build` then `next start` on port 3200). It is what visitors get, and a development server would hide build errors. `playwright.config.ts` builds and starts it, and reuses a server that is already running when not on CI.
- **Locators are roles, labels and names** (`getByRole`, `getByLabel`), never CSS classes. A test then fails for the reason a person would fail: the button has no name, or the label is gone. This also keeps the accessibility work of chapter 7 honest.
- **No test depends on another or on shared data.** Every test gets a fresh browser profile, so an empty cart, and the tests run side by side.
- **Chromium only.** One browser keeps the run fast and the cost low. Firefox and WebKit can be added as projects later.
- **A trace is recorded on the first retry** (`trace: "on-first-retry"`) and the HTML report goes to `playwright-report/`, so a failing run on CI can be opened and replayed. Neither folder is committed.
- **Secrets stay out.** The test server gets the fake practice key from the config, never a real one.

## What each one catches

| Bug | Unit test | End-to-end test |
| --- | --- | --- |
| `0.1 + 0.2` gives `0.30000000000000004` | Yes, in milliseconds | Only if someone notices the screen |
| Free shipping at exactly the limit (`>=` written as `>`) | Yes | No |
| The "Pay now" button has no handler | No | Yes |
| The form is not labelled, so no locator finds it | No | Yes |
| The declined message is not announced (`role="alert"` removed) | No | Yes |
| Two pieces work alone but not together | No | Yes |

## Consequences

- A change to pricing fails in under a second with the broken case named. A change to the checkout fails in about ten seconds with a trace.
- End-to-end tests are slower and a little more fragile than unit tests, so there are few of them and only for paths where a failure costs a sale.
- The unit tests prove the arithmetic, not that the page uses it. The end-to-end test covers that link only for the one item it buys.
- Component tests (lesson OBS-10), visual regression (OBS-13) and contract tests (OBS-14) are not in the shop yet. They would sit between the two.

## Alternatives rejected

- **Only end-to-end tests.** Slow, and a rounding bug would need a new browser run for each case.
- **Only unit tests.** They cannot see a button that is not connected to anything.
- **Cypress, Selenium.** Playwright waits for elements by itself, records traces and runs several tests at once without extra setup.
- **Testing against `pnpm dev`.** Faster to start, but it is not the code that ships.
