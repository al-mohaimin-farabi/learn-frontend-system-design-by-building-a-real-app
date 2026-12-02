// One way to write a log line, so every message has the same shape and can be searched:
// a level, the module that wrote it, what happened, and the data that explains it.
// Use this instead of console.log (chapter 9 sends these lines to a reporting service).
type Level = "error" | "warn" | "info";

export function log(
  level: Level,
  module: string,
  message: string,
  data: Record<string, unknown> = {},
) {
  console[level](JSON.stringify({ level, module, message, ...data }));
}
