import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// This file is an ES module (.mts) because the project itself is not one, and Vite wants
// to load its config as one. __dirname does not exist here, so the folder comes from the URL.
const projectFolder = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // The same "@/" shortcut as tsconfig.json, so a test imports code the way the app does.
      "@": projectFolder,
      // "server-only" throws when it is imported outside a Next.js server build, which is
      // exactly where a test runs. An empty file lets a test import server code (lib/flags.ts).
      "server-only": fileURLToPath(
        new URL("vitest.server-only-stub.ts", import.meta.url),
      ),
    },
  },
  test: {
    // Plain functions: no browser needed. Component and browser behaviour are covered by the
    // end-to-end test (step 9.4), which lives in e2e/ and is not listed here.
    environment: "node",
    include: ["{app,components,features,lib}/**/*.test.ts"],
  },
});
