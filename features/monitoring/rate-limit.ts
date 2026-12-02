import "server-only";

// A fixed window: at most `limit` requests in each minute. One counter per name, shared by
// everyone, so a flood from many visitors is stopped too. It is not fair to each visitor
// (one noisy browser can use the whole budget). A real system limits per client at the edge
// (a CDN or proxy) and keeps the counters in Redis.
const WINDOW_MS = 60_000;

const globalForLimits = globalThis as unknown as {
  rateWindows?: Map<string, { startedAt: number; count: number }>;
};
const windows = (globalForLimits.rateWindows ??= new Map());

export function allowRequest(name: string, limit: number, now = Date.now()) {
  const current = windows.get(name);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    windows.set(name, { startedAt: now, count: 1 });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}
