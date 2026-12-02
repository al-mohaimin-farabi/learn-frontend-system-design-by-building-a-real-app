// The server-side half of the monitoring feature, for route handlers and Server Components.
// Kept apart from index.ts so the browser bundle never receives server-only code.
export { readBeaconBody } from "./beacon-request";
export { parseErrorReport } from "./error-report";
export {
  listErrorReports,
  listVitalReports,
  saveErrorReport,
  saveVitalReport,
} from "./store";
export { StatsView } from "./stats-view";
export { parseVitalReport, summarizeVitals } from "./vitals";

// The list of reported errors shows stack traces, which are internal details. A real shop
// would put it behind a login; this practice app lets you read it while developing, or when
// ALLOW_DEBUG_ENDPOINTS=true is set on purpose.
export function debugEndpointsAllowed() {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_DEBUG_ENDPOINTS === "true"
  );
}
