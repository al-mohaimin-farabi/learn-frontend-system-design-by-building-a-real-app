import { defineConfig, devices } from "@playwright/test";

// A port of its own, so the tests never meet `pnpm dev` (3000) or a `pnpm start` you left running.
const PORT = 3200;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  // Every test starts with an empty cart and its own browser profile, so they cannot disturb
  // each other, and running them side by side is safe.
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // A test that passes only on the second try is flaky. On CI one retry keeps a single slow
  // machine from failing a pull request, and the trace of that retry says what happened.
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["list"],
  ],
  use: {
    baseURL,
    // Recorded only when a test failed once and is being tried again: a trace is large,
    // and a test that passes does not need one.
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // The tests run against the production build: it is what visitors get, and it is the
    // only one with the service worker, the real caching and no development overlay.
    command: `pnpm build && pnpm exec next start -p ${PORT}`,
    url: baseURL,
    // Building takes a while on a cold machine.
    timeout: 300_000,
    // On your machine a server that is already up is reused, so a second run starts at once.
    // On CI a leftover server would hide a broken build, so there it always starts fresh.
    reuseExistingServer: !process.env.CI,
    env: {
      // The practice key from .env.example. It is fake, and a fresh checkout (CI) has no
      // .env.local to read it from. Never put a real key here.
      PAYMENT_SECRET_KEY: "sk_test_cartwheel_practice_key_not_real",
      // Lets a test choose the checkout with ?flag.newCheckout=on|off, whatever the build's
      // NODE_ENV (decision 0003). FLAG_NEW_CHECKOUT pins what the flag says when no override is given.
      ALLOW_FLAG_OVERRIDES: "true",
      FLAG_NEW_CHECKOUT: "off",
      // Lets a test read what the browser reported (decision 0005).
      ALLOW_DEBUG_ENDPOINTS: "true",
    },
  },
});
