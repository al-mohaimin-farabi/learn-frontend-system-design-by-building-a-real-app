# monitoring

## What it owns

Knowing what happens to real visitors: errors that break a page (step 9.1) and, from step 9.2, the speed they experience (Web Vitals). The browser reports to our own server; the server checks every report, writes it to its log and keeps a small bounded list in memory. Nothing here uses a database or an outside service.

## Public API

`index.ts` (safe in the browser):

| Export           | What it is                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `reportError`    | `reportError(thrown, "render" \| "event" \| "promise")`: sends one report with `sendBeacon` |
| `ErrorListeners` | Mounted once in the layout: reports errors from `window` `error` and `unhandledrejection`   |
| `DebugPanel`     | The three "throw a test error" buttons of `/[lang]/debug`                                   |

`server.ts` (route handlers and Server Components only):

| Export                                | What it is                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| `readBeaconBody(request, "errors")`   | Origin, rate limit, size and JSON checks. Answers the body or an error response |
| `parseErrorReport`                    | Validates and trims a body into an `ErrorReport`                                |
| `saveErrorReport`, `listErrorReports` | The last 50 reports, in memory                                                  |
| `debugEndpointsAllowed`               | Whether `GET /api/errors` may answer (development, or `ALLOW_DEBUG_ENDPOINTS=true`) |

## Routes

`POST /api/errors` takes `{ kind, message, stack, digest?, page, userAgent, timestamp }` and answers `204`, or `400`, `403`, `413`, `429`. `GET /api/errors` answers `{ errors: [...] }`, newest first. Why it is built this way: decision `0005`.

## Limits

The list lives in the server's memory. A restart empties it, and each server process has its own. A real system uses an error tracker.

## Must not import

- Any other feature. Monitoring is cross-cutting: the pages and the layout use it, never the other way round.
- Any file inside another feature. Use its public entry.

## How to test it by hand

1. Open `/en/debug` and press "Crash while drawing". The page is replaced by "Something went wrong"; "Try again" brings it back.
2. Press "Throw in a click" and "Reject a promise". The page stays as it is.
3. In the terminal that runs the server, look for three lines like `{"level":"error","module":"client-error","message":"Test error: ...","kind":"render","page":"/en/debug",...}`.
4. Open `/api/errors` (while developing) to read the last reports, newest first.
