// A random id that tells one browser from another, without knowing who the visitor is.
// It has no personal data in it. The proxy gives it out on the first visit, and the
// feature flags use it to decide who is in a rollout (see lib/flags.ts).
// No server-only import here: the proxy file needs it too.
export const VISITOR_COOKIE = "cartwheel_visitor";

export const VISITOR_COOKIE_OPTIONS = {
  // Only the server reads it. A script on the page has no use for it, so it can't leak it.
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  // A year: long enough that a visitor stays in the same group while a rollout grows.
  maxAge: 60 * 60 * 24 * 365,
} as const;

export function newVisitorId() {
  return crypto.randomUUID();
}
