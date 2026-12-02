import {
  debugEndpointsAllowed,
  listErrorReports,
  parseErrorReport,
  readBeaconBody,
  saveErrorReport,
} from "@/features/monitoring/server";
import { log } from "@/lib/log";

// POST /api/errors   body: { kind, message, stack, digest?, page, userAgent, timestamp }
// The browser sends this with sendBeacon when a page crashes or throws (step 9.1).
// kind is "render", "event" or "promise". Answers 204 with no body: a beacon ignores it.
export async function POST(request: Request) {
  const read = await readBeaconBody(request, "errors");
  if ("response" in read) return read.response;

  const report = parseErrorReport(read.body);
  if (!report) {
    return Response.json(
      { error: "Send kind, message, page and timestamp." },
      { status: 400 },
    );
  }

  saveErrorReport(report);
  // The page and the context are the point: "TypeError" alone does not tell you where to look.
  log("error", "client-error", report.message, {
    kind: report.kind,
    page: report.page,
    digest: report.digest,
    userAgent: report.userAgent,
    timestamp: report.timestamp,
    stack: report.stack,
  });
  return new Response(null, { status: 204 });
}

// GET /api/errors   ->   { "errors": [ ...the last 50, newest first ] }
// For debugging: open it after throwing a test error on /en/debug. Hidden (404) on a
// production server unless ALLOW_DEBUG_ENDPOINTS=true.
export function GET() {
  if (!debugEndpointsAllowed()) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ errors: listErrorReports() });
}
