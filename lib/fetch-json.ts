import { withPracticeParams } from "@/lib/practice-query";

// The one way the shop's pages ask the server for JSON. It adds three things plain
// `fetch` doesn't have: a time limit, retries that wait longer each time, and errors
// that say what kind of failure it was.

/** The server answered, but with an error status. */
export class HttpError extends Error {
  constructor(
    public status: number,
    public serverMessage?: string,
    // How long the server asked us to wait before trying again (Retry-After).
    public retryAfterMs?: number,
  ) {
    super(`The server answered ${status}`);
  }
}

/** No answer arrived in time. */
export class TimeoutError extends Error {
  constructor() {
    super("The request took too long");
  }
}

/** The request never reached the server: offline, or the connection broke. */
export class NetworkError extends Error {
  constructor(
    // True when the browser itself reports that the device has no connection.
    public offline = false,
  ) {
    super("The network is not reachable");
  }
}

type FetchJsonOptions = {
  method?: string;
  /** Sent as the body, as JSON. */
  json?: unknown;
  /** Extra headers, such as the CSRF token. */
  headers?: Record<string, string>;
  /** Lets the caller cancel the request, and its waits between retries. */
  signal?: AbortSignal;
  /** Give up on one attempt after this long. */
  timeoutMs?: number;
  /** How many more times to try after a failure. Only for requests that are safe to repeat. */
  retries?: number;
};

const DEFAULT_TIMEOUT_MS = 8000;
const BASE_DELAY_MS = 500;
const MAX_DELAY_MS = 8000;

// Only failures that may pass on their own are worth trying again. A 404 or a 402 won't.
function canRetry(error: unknown) {
  // Offline: waiting a few seconds won't bring the connection back, so fail fast.
  if (error instanceof NetworkError) return !error.offline;
  if (error instanceof TimeoutError) return true;
  return (
    error instanceof HttpError && (error.status === 429 || error.status >= 500)
  );
}

// Wait longer after each failure, and add randomness, so many visitors who failed together
// don't all come back at the same moment (a "retry storm").
function delayBeforeRetry(attempt: number, error: unknown) {
  // If the server said how long to wait, believe it.
  if (error instanceof HttpError && error.retryAfterMs !== undefined) {
    return Math.min(error.retryAfterMs, MAX_DELAY_MS);
  }
  const ceiling = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return Math.random() * ceiling;
}

function parseRetryAfter(header: string | null) {
  const seconds = Number(header);
  return header !== null && Number.isFinite(seconds)
    ? seconds * 1000
    : undefined;
}

// A wait that stops at once if the caller cancels.
function sleep(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

async function attempt<T>(url: string, options: FetchJsonOptions): Promise<T> {
  const timeout = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  try {
    const response = await fetch(url, {
      method: options.method,
      headers: {
        ...(options.json ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      body: options.json ? JSON.stringify(options.json) : undefined,
      signal,
    });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new HttpError(
        response.status,
        typeof body?.error === "string" ? body.error : undefined,
        parseRetryAfter(response.headers.get("Retry-After")),
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    // The caller cancelled on purpose: pass it on untouched, so it is never retried.
    if (options.signal?.aborted) throw error;
    if (timeout.aborted) throw new TimeoutError();
    // fetch reports a connection that failed as a TypeError.
    if (error instanceof TypeError) throw new NetworkError(!navigator.onLine);
    throw error;
  }
}

export async function fetchJson<T = unknown>(
  url: string,
  options: FetchJsonOptions = {},
): Promise<T> {
  const target = withPracticeParams(url);
  const retries = options.retries ?? 0;

  for (let tried = 0; ; tried += 1) {
    try {
      return await attempt<T>(target, options);
    } catch (error) {
      if (tried >= retries || !canRetry(error)) throw error;
      await sleep(delayBeforeRetry(tried, error), options.signal);
    }
  }
}
