import {
  listVitalReports,
  parseVitalReport,
  readBeaconBody,
  saveVitalReport,
  summarizeVitals,
} from "@/features/monitoring/server";

// POST /api/vitals   body: { name, value, rating, id, page, navigationType, device }
// The browser sends one report per Web Vital with sendBeacon (step 9.2). name is LCP, INP,
// CLS, FCP or TTFB. Answers 204 with no body: a beacon ignores it.
export async function POST(request: Request) {
  const read = await readBeaconBody(request, "vitals");
  if ("response" in read) return read.response;

  const report = parseVitalReport(read.body);
  if (!report) {
    return Response.json(
      {
        error:
          "Send name (LCP, INP, CLS, FCP or TTFB), a finite value, rating, id, page, navigationType and device.",
      },
      { status: 400 },
    );
  }

  saveVitalReport(report);
  return new Response(null, { status: 204 });
}

// GET /api/vitals   ->   { total, overall, byPage, byDevice }
// The 75th percentile (p75) of each metric, overall and split by page and by device.
// Only sums: no single visit can be read from it, so it needs no login. The same numbers
// are drawn on the /stats page.
export function GET() {
  return Response.json(summarizeVitals(listVitalReports()));
}
