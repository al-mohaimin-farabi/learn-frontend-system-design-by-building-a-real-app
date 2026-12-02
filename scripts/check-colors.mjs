// Searches the code for colours written by hand.
// Run it with: pnpm check:colors
//
// Every colour in Cartwheel is a token (a CSS variable such as --background) defined once in
// app/globals.css, in a light and a dark version. A component that writes "#ffffff" or
// "bg-white" by hand does not change when the theme does, so it breaks in dark mode.
// What it looks for, in app/, features/ and components/ (not globals.css, where tokens live):
//   1. Hex colours (#fff, #1a2b3c).
//   2. Colour functions (rgb(), hsl(), oklch() ...).
//   3. Tailwind's fixed palette (bg-white, text-gray-600, border-red-500/20 ...) and
//      arbitrary values such as bg-[#fff]. Tokens (bg-background, text-muted-foreground) are fine.
//   4. Colours in inline styles (style={{ color: "red" }}).
// Page and toolbar colours that browsers read outside CSS live in lib/theme-colors.ts.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const FOLDERS = ["app", "features", "components"];
const SOURCE_FILES = /\.(ts|tsx|css|svg)$/;
const TOKEN_FILE = path.join("app", "globals.css");

const PALETTE =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITIES =
  "bg|text|border|ring|fill|stroke|from|via|to|divide|outline|shadow|accent|caret|decoration|placeholder";

const RULES = [
  {
    name: "a hex colour",
    pattern: /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/,
  },
  {
    name: "a colour function",
    pattern: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/,
  },
  {
    name: "a fixed Tailwind colour",
    pattern: new RegExp(
      String.raw`\b(?:${UTILITIES})-(?:${PALETTE})(?:-\d{2,3})?(?:\/\d+)?(?![\w-])`,
    ),
  },
  {
    name: "an arbitrary colour value",
    pattern: new RegExp(String.raw`\b(?:${UTILITIES})-\[(?:#|rgb|hsl|oklch)`),
  },
  {
    name: "a colour in an inline style",
    pattern: /\b(?:color|backgroundColor|borderColor|fill|stroke)\s*:\s*["'`]/,
  },
];

function* walk(folder) {
  if (!existsSync(folder)) return;
  for (const entry of readdirSync(folder)) {
    const file = path.join(folder, entry);
    if (statSync(file).isDirectory()) yield* walk(file);
    else if (SOURCE_FILES.test(file)) yield file;
  }
}

const files = FOLDERS.flatMap((folder) => [...walk(path.join(root, folder))])
  .map((file) => path.relative(root, file))
  .filter((file) => file !== TOKEN_FILE);

const findings = [];
for (const file of files) {
  const lines = readFileSync(path.join(root, file), "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const { name, pattern } of RULES) {
      // Every match on the line, so one line with two bad colours reports both.
      for (const match of line.matchAll(new RegExp(pattern, "g"))) {
        findings.push({
          where: `${file}:${index + 1}`,
          what: name,
          text: match[0],
        });
      }
    }
  });
}

if (findings.length > 0) {
  console.error(`Found ${findings.length} hardcoded colour(s):`);
  for (const { where, what, text } of findings) {
    console.error(`  ${where}: ${what} (${text})`);
  }
  console.error(
    "Use a token from app/globals.css (bg-background, text-muted-foreground, border-destructive ...), or add one there for light and dark.",
  );
  process.exit(1);
}

console.log(
  `Checked ${files.length} files in ${FOLDERS.join(", ")}: no hardcoded colours found.`,
);
