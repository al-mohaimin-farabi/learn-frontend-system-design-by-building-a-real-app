// The public API of the monitoring feature: the only file other code may import from.
// It holds only code that is safe in the browser (see ./server.ts for the rest).
export { ErrorListeners } from "./error-listeners";
export { DebugPanel } from "./debug-panel";
export { reportError } from "./report-error";
export { WebVitalsReporter } from "./web-vitals-reporter";
