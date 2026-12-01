// Searches the files a visitor's browser can download for secrets.
// Run it after `pnpm build`: pnpm build && pnpm check:secrets
//
// What a browser can get: everything in .next/static (the JavaScript and CSS), the pages
// built ahead of time (.html and .rsc files), and everything in public/.
// What it looks for:
//   1. The value of every variable in your .env files that does NOT start with
//      NEXT_PUBLIC_. Those must stay on the server.
//   2. Text shaped like well-known secret keys, in case a key was pasted into the code.
// It prints the file and the NAME of what it found, never the secret itself.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const TEXT_FILES = /\.(js|css|html|rsc|json|txt|map|mjs)$/;
const ENV_FILES = [".env", ".env.local", ".env.production", ".env.example"];

const KEY_SHAPES = [
  {
    name: "a payment secret key (sk_test_ / sk_live_)",
    pattern: /sk_(test|live)_[A-Za-z0-9_]{8,}/,
  },
  { name: "an AWS access key", pattern: /AKIA[0-9A-Z]{16}/ },
  { name: "a GitHub token", pattern: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: "a private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
];

// Values of server-only variables, with the name they came from.
function readServerOnlySecrets() {
  const secrets = new Map();
  for (const fileName of ENV_FILES) {
    const file = path.join(root, fileName);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      const [, name, rawValue] = match;
      const value = rawValue.replace(/^["']|["']$/g, "");
      // Short values (such as "true" or "3000") would match everything, so skip them.
      if (name.startsWith("NEXT_PUBLIC_") || value.length < 8) continue;
      secrets.set(value, name);
    }
  }
  return secrets;
}

function* walk(folder) {
  if (!existsSync(folder)) return;
  for (const entry of readdirSync(folder)) {
    const file = path.join(folder, entry);
    if (statSync(file).isDirectory()) yield* walk(file);
    else if (TEXT_FILES.test(file)) yield file;
  }
}

const builtFolder = path.join(root, ".next");
if (!existsSync(builtFolder)) {
  console.error("There is no .next folder. Run `pnpm build` first.");
  process.exit(2);
}

const serverOnlySecrets = readServerOnlySecrets();

// Pages built ahead of time sit in .next/server/app; only their text files are public.
const browserVisible = [
  ...walk(path.join(builtFolder, "static")),
  ...[...walk(path.join(builtFolder, "server", "app"))].filter((file) =>
    /\.(html|rsc)$/.test(file),
  ),
  ...walk(path.join(root, "public")),
];

const findings = [];
for (const file of browserVisible) {
  const text = readFileSync(file, "utf8");
  for (const [value, name] of serverOnlySecrets) {
    if (text.includes(value))
      findings.push({ file, what: `the value of ${name}` });
  }
  for (const { name, pattern } of KEY_SHAPES) {
    if (pattern.test(text)) findings.push({ file, what: name });
  }
}

if (findings.length > 0) {
  console.error(`Found ${findings.length} secret(s) a visitor could download:`);
  for (const { file, what } of findings) {
    console.error(`  ${path.relative(root, file)}: ${what}`);
  }
  console.error("Move them to server-only code and rebuild.");
  process.exit(1);
}

console.log(
  `Checked ${browserVisible.length} browser-visible files against ${serverOnlySecrets.size} server-only value(s) and ${KEY_SHAPES.length} key shapes: no secrets found.`,
);
