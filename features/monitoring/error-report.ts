// What the browser tells the server when something breaks, and how the server checks it.
// Both sides import this file, so the shape is written once.

export const ERROR_KINDS = ["render", "event", "promise"] as const;
/** render: a component crashed while drawing. event: a click or timer threw. promise: a rejection nobody handled. */
export type ErrorReportKind = (typeof ERROR_KINDS)[number];

export type ErrorReport = {
  kind: ErrorReportKind;
  message: string;
  stack: string;
  /** Next.js's id for a server error: it matches the line in the server's own log. */
  digest?: string;
  /** Where the visitor was: the path and the query string. */
  page: string;
  userAgent: string;
  /** When it happened, as an ISO date. */
  timestamp: string;
};

// The server never trusts the browser. Anyone can send anything to /api/errors, so every
// text is cut to a size that fits a real stack trace and nothing more.
export const ERROR_LIMITS = {
  message: 500,
  stack: 4000,
  digest: 100,
  page: 300,
  userAgent: 300,
} as const;

function readText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.slice(0, maxLength) : undefined;
}

/** Returns a clean report, or undefined when the body is not one. Too-long texts are cut, not refused. */
export function parseErrorReport(body: unknown): ErrorReport | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const input = body as Record<string, unknown>;

  const kind = ERROR_KINDS.find((allowed) => allowed === input.kind);
  const message = readText(input.message, ERROR_LIMITS.message);
  const page = readText(input.page, ERROR_LIMITS.page);
  const timestamp = readText(input.timestamp, 40);
  if (!kind || !message || !page || !timestamp) return undefined;
  if (Number.isNaN(Date.parse(timestamp))) return undefined;

  return {
    kind,
    message,
    page,
    timestamp,
    stack: readText(input.stack, ERROR_LIMITS.stack) ?? "",
    userAgent: readText(input.userAgent, ERROR_LIMITS.userAgent) ?? "",
    digest: readText(input.digest, ERROR_LIMITS.digest),
  };
}
