import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Each feature (features/cart, features/checkout ...) has one public door: its index.ts,
// plus server.ts for code that only runs on the server. Everything else in the folder is
// private, so a feature can be reorganised inside without breaking the rest of the app.
const featureDoors = {
  group: ["@/features/*/*", "!@/features/*/server"],
  message:
    'Import from the feature\'s public entry instead: "@/features/<name>" (or "@/features/<name>/server" for server-only code). Files inside a feature folder are private.',
};

// Inside a feature, "../" leads out of the folder and into another feature's files.
const noClimbingOut = {
  group: ["../*"],
  message:
    'Do not reach into another folder with "../". Use "@/features/<name>" for another feature, or "@/lib" and "@/components" for shared code.',
};

// no-restricted-imports does not look at import("...") calls, so they get their own check.
const noDeepDynamicImports = {
  selector:
    "ImportExpression[source.value=/^@\\/features\\/[^\\/]+\\/(?!server$)/]",
  message: featureDoors.message,
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-restricted-imports": ["error", { patterns: [featureDoors] }],
      "no-restricted-syntax": ["error", noDeepDynamicImports],
    },
  },
  {
    files: ["features/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [featureDoors, noClimbingOut] },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by Playwright (step 9.4): reports and traces, not our code.
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
