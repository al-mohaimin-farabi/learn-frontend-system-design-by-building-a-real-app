"use client";

import { useEffect } from "react";

import { reportError } from "./report-error";

// Errors that no error boundary can see: a click handler that throws, a timer, a promise
// nobody awaited. The browser announces them on `window`, so one listener each, installed once.
// Mounted once in the root layout.
export function ErrorListeners() {
  // The listeners belong to the browser's window, not to React, so they are added after the
  // first render and removed when this goes away.
  useEffect(() => {
    function reportEventError(event: ErrorEvent) {
      // event.error is empty for a script from another site: only the message is left.
      reportError(event.error ?? event.message, "event");
    }
    function reportRejection(event: PromiseRejectionEvent) {
      reportError(event.reason, "promise");
    }

    window.addEventListener("error", reportEventError);
    window.addEventListener("unhandledrejection", reportRejection);
    return () => {
      window.removeEventListener("error", reportEventError);
      window.removeEventListener("unhandledrejection", reportRejection);
    };
  }, []);

  return null;
}
