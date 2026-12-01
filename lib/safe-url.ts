// A link typed by a visitor can start with `javascript:`, and a click on it runs code
// on our page. Only web addresses are allowed through: anything else gives undefined.
// The server uses this before saving, and the page uses it again before drawing a link,
// because data saved earlier (or by another door) was never checked.
const ALLOWED_PROTOCOLS = ["http:", "https:"];

export function toSafeUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value.trim());
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? url.href : undefined;
  } catch {
    // Not an address at all, such as "hello".
    return undefined;
  }
}
