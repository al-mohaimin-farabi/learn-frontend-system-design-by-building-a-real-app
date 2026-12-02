// Gives the browser a turn to paint and handle clicks and typing, then carries on.
// scheduler.yield() is not in every browser yet, so fall back to setTimeout.
export function yieldToMain(): Promise<void> {
  const scheduler = (
    globalThis as { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}
