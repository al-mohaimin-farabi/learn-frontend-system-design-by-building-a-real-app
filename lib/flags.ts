import "server-only";

import { createHash } from "node:crypto";

import { cookies } from "next/headers";

import flagsFile from "@/config/flags.json";
import { log } from "@/lib/log";
import { VISITOR_COOKIE } from "@/lib/visitor-id";

// Feature flags: switches that let new code ship turned off, then reach 10% of visitors,
// then everyone, and be switched off again without a new release.
// The rules live in config/flags.json. The decision is made here, on the server, so the page
// that arrives already is the right one: no flash of the old version, no second request.

export type FlagName = keyof typeof flagsFile;
type FlagRule = { enabled: boolean; rolloutPercent: number };

// newCheckout becomes FLAG_NEW_CHECKOUT.
function envNameFor(flag: FlagName) {
  return `FLAG_${flag.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase()}`;
}

// The environment beats the file, so a live site can switch a flag off by changing a
// variable and restarting. "on" is everyone, "off" is no one, a number from 0 to 100 is a rollout.
function readEnvironmentRule(flag: FlagName): FlagRule | undefined {
  const name = envNameFor(flag);
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) return undefined;
  if (value === "on") return { enabled: true, rolloutPercent: 100 };
  if (value === "off") return { enabled: false, rolloutPercent: 0 };

  const percent = Number(value);
  if (Number.isInteger(percent) && percent >= 0 && percent <= 100) {
    return { enabled: true, rolloutPercent: percent };
  }
  // A typo must not silently turn a feature on for everyone, so the file's rule stays.
  log("warn", "flags", "Ignored an invalid flag variable", { name, value });
  return undefined;
}

// The same visitor and flag always give the same number from 0 to 99, and the numbers are
// spread evenly. A visitor in the first 10% stays in when the rollout grows to 20%.
// The flag's name is part of what is hashed, so one flag's 10% is not the same people as another's.
export function bucketOf(flag: FlagName, visitorId: string) {
  const hash = createHash("sha256").update(`${flag}:${visitorId}`).digest();
  return hash.readUInt32BE(0) % 100;
}

/** Whether this flag is on for this visitor. No visitor id means "not in the rollout". */
export function isEnabled(flag: FlagName, visitorId: string | undefined) {
  const rule = readEnvironmentRule(flag) ?? flagsFile[flag];
  if (!rule.enabled) return false;
  if (rule.rolloutPercent >= 100) return true;
  if (!visitorId) return false;
  return bucketOf(flag, visitorId) < rule.rolloutPercent;
}

export async function getVisitorId() {
  return (await cookies()).get(VISITOR_COOKIE)?.value;
}

// ?flag.newCheckout=on or =off lets you try one version without changing any rule.
// Anyone can type it, so it is only honoured while developing, or when ALLOW_FLAG_OVERRIDES
// is set on purpose (the practice app sets it in .env.example). On a real shop it stays off:
// a flag that guards something unfinished must not be switchable from the address bar.
export function flagFromQuery(
  flag: FlagName,
  query: Record<string, string | string[] | undefined>,
) {
  const allowed =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_FLAG_OVERRIDES === "true";
  if (!allowed) return undefined;

  const value = query[`flag.${flag}`];
  if (value === "on") return true;
  if (value === "off") return false;
  return undefined;
}
