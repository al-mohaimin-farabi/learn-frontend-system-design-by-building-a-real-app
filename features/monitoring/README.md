# monitoring

## What it owns

Knowing what happens to real visitors: errors that break a page (step 9.1) and the speed they experience, as Web Vitals (step 9.2). The browser reports to our own server; the server checks every report, writes errors to its log and keeps small, bounded lists in memory. Nothing here uses a database or an outside service.

## Public API

`index.ts` (safe in the browser):

| Export               | What it is                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `reportError`        | `reportError(thrown, "render" \| "event" \| "promise")`: sends one report with `sendBeacon` |
| `ErrorListeners`     | Mounted once in the layout: reports errors from `window` `error` and `unhandledrejection`   |
| `WebVitalsReporter`  | Mounted once in the layout: sends each Web Vital to `/api/vitals`                           |
| `DebugPanel`         | The three "throw a test error" buttons of `/[lang]/debug`                                   |

`server.ts` (route handlers and Server Components only):

| Export                                     | What it is                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `readBeaconBody(request, "errors" \| "vitals")` | Origin, rate limit, size and JSON checks. Answers the body or an error response |
| `parseErrorReport`, `parseVitalReport`     | Validate and trim a body into a report, or answer `undefined`                       |
| `saveErrorReport`, `listErrorReports`      | The last 50 errors, in memory                                                       |
| `saveVitalReport`, `listVitalReports`      | The last 2,000 Web Vitals, in memory                                                |
| `summarizeVitals`                          | The p75 of each metric: overall, by page and by device                              |
| `StatsView`                                | The body of `/[lang]/stats`: tables with the p75 of LCP, INP and CLS                |
| `debugEndpointsAllowed`                    | Whether `GET /api/errors` may answer (development, or `ALLOW_DEBUG_ENDPOINTS=true`) |

## Routes

| Route                | Body or answer                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `POST /api/errors`   | `{ kind, message, stack, digest?, page, userAgent, timestamp }`. Answers `204`, or `400`, `403`, `413`, `429` |
| `GET /api/errors`    | `{ errors: [...] }`, newest first. `404` on a production server unless `ALLOW_DEBUG_ENDPOINTS=true` |
| `POST /api/vitals`   | `{ name, value, rating, id, page, navigationType, device }`. Answers `204`, or `400`, `403`, `413`, `429` |
| `GET /api/vitals`    | `{ total, overall, byPage, byDevice }`: p75 and a count for each metric                          |

Why it is built this way: decisions `0005` (errors) and `0006` (Web Vitals).

## Limits

The lists live in the server's memory. A restart empties them, and each server process has its own, so with several servers each one only sees part of the traffic. A real system sends errors to a tracker such as Sentry and metrics to a database or an analytics service. Rate limits are one counter for everyone, not one per visitor.

## Must not import

- Any other feature. Monitoring is cross-cutting: the pages and the layout use it, never the other way round.
- Any file inside another feature. Use its public entry.

## How to test it by hand

1. Open `/en/debug` and press "Crash while drawing". The page is replaced by "Something went wrong"; "Try again" brings it back.
2. Press "Throw in a click" and "Reject a promise". The page stays as it is.
3. In the terminal that runs the server, look for three lines like `{"level":"error","module":"client-error","message":"Test error: ...","kind":"render","page":"/en/debug",...}`.
4. Open `/api/errors` (while developing) to read the last reports, newest first.
5. Visit a few pages, then switch to another tab or close the page (INP and CLS are final only then). Open `/en/stats`: LCP, INP and CLS appear, with a p75 and a rating for all visits, each page and each device size. `/api/vitals` has the same numbers as JSON. On a fresh server the page says there is no data yet.
