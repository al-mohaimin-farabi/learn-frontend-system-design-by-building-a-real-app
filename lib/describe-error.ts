import { HttpError, NetworkError, TimeoutError } from "@/lib/fetch-json";

// The one place that turns a failure into words a shopper can use.
// Each kind of failure gets its own message, because each one needs a different next step.

export type ErrorKind =
  | "offline"
  | "network"
  | "timeout"
  | "rate-limited"
  | "server"
  | "not-found"
  | "rejected"
  | "unknown";

export type DescribedError = {
  kind: ErrorKind;
  /** What happened, in a few words. */
  title: string;
  /** What the shopper can do about it. */
  hint: string;
  /** Whether pressing "Try again" has any chance of working. */
  canRetry: boolean;
};

export function describeError(error: unknown): DescribedError {
  if (error instanceof NetworkError) {
    return error.offline
      ? {
          kind: "offline",
          title: "You are offline",
          hint: "Check your connection. This will work again when you are back online.",
          canRetry: true,
        }
      : {
          kind: "network",
          title: "We could not reach the shop",
          hint: "Your connection may be weak. Please try again.",
          canRetry: true,
        };
  }
  if (error instanceof TimeoutError) {
    return {
      kind: "timeout",
      title: "This is taking too long",
      hint: "The shop is slow to answer right now. Please try again.",
      canRetry: true,
    };
  }
  if (error instanceof HttpError) {
    if (error.status === 429) {
      return {
        kind: "rate-limited",
        title: "Too many requests",
        hint: "Please wait a moment, then try again.",
        canRetry: true,
      };
    }
    if (error.status >= 500) {
      return {
        kind: "server",
        title: "Something went wrong on our side",
        hint: "It is not your fault. Please try again in a moment.",
        canRetry: true,
      };
    }
    if (error.status === 404) {
      return {
        kind: "not-found",
        title: "We could not find that",
        hint: "It may have been removed.",
        canRetry: false,
      };
    }
    // Other 4xx: the server understood and said no, and often says why.
    return {
      kind: "rejected",
      title: error.serverMessage ?? "That could not be done",
      hint: "Please check what you entered.",
      canRetry: false,
    };
  }
  return {
    kind: "unknown",
    title: "Something went wrong",
    hint: "Please try again.",
    canRetry: true,
  };
}

// The title and the hint as one line, for places with room for a single message.
// A server's own message may already end with a full stop, so it is not doubled.
export function describeErrorAsSentence(error: unknown) {
  const { title, hint } = describeError(error);
  return `${title.replace(/\.$/, "")}. ${hint}`;
}
