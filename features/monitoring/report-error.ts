import type { ErrorReport, ErrorReportKind } from "./error-report";
import { sendJson } from "./send-json";

// One page load may not report more than this, and never the same error twice. A broken
// loop (a timer that throws every second) would otherwise bury the server in copies.
const MAX_REPORTS_PER_PAGE_LOAD = 10;
const alreadyReported = new Set<string>();

// Anything can be thrown: an Error, a string, undefined. Make it one shape.
function describeThrown(thrown: unknown) {
  if (thrown instanceof Error) {
    const digest = (thrown as Error & { digest?: unknown }).digest;
    return {
      message: thrown.message || thrown.name,
      stack: thrown.stack ?? "",
      digest: typeof digest === "string" ? digest : undefined,
    };
  }
  return { message: String(thrown), stack: "", digest: undefined };
}

/** Tells the server what broke and where. Safe to call from anywhere in the browser. */
export function reportError(thrown: unknown, kind: ErrorReportKind) {
  if (alreadyReported.size >= MAX_REPORTS_PER_PAGE_LOAD) return;

  const { message, stack, digest } = describeThrown(thrown);
  const fingerprint = `${kind}|${message}|${stack}`;
  if (alreadyReported.has(fingerprint)) return;
  alreadyReported.add(fingerprint);

  const report: ErrorReport = {
    kind,
    message,
    stack,
    digest,
    page: window.location.pathname + window.location.search,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  };
  sendJson("/api/errors", report);
}
