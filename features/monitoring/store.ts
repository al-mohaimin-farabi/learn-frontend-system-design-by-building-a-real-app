import "server-only";

import type { ErrorReport } from "./error-report";

// Everything the monitoring routes remember. There is no database: this is a list in the
// server's memory, so it is empty again after a restart and each server process has its own.
// A real system sends errors to a tracker (Sentry) and metrics to an analytics store.
// On `globalThis` so the route and the page see the same list in development too.
// Both lists are capped: the oldest entry is dropped first, so memory can never grow without end.
const MAX_STORED_ERRORS = 50;

export type StoredErrorReport = ErrorReport & {
  id: string;
  receivedAt: string;
};

const globalForMonitoring = globalThis as unknown as {
  storedErrors?: StoredErrorReport[];
};
const storedErrors = (globalForMonitoring.storedErrors ??= []);

export function saveErrorReport(report: ErrorReport) {
  storedErrors.push({
    ...report,
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
  });
  if (storedErrors.length > MAX_STORED_ERRORS) storedErrors.shift();
}

/** The most recent first. */
export function listErrorReports() {
  return [...storedErrors].reverse();
}
