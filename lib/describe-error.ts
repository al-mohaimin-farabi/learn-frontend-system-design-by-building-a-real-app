import { HttpError, NetworkError, TimeoutError } from "@/lib/fetch-json";
import type { Dictionary } from "@/lib/i18n/messages/en";

// The one place that turns a failure into words a shopper can use.
// Each kind of failure gets its own message, because each one needs a different next step.
// The words themselves live in the `errors` messages of each language, so this file only
// decides WHICH message fits. A caller passes its language's messages in, because this is a
// plain function and cannot read the language by itself.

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

type ErrorMessages = Dictionary["errors"];

export function describeError(
  error: unknown,
  errors: ErrorMessages,
): DescribedError {
  if (error instanceof NetworkError) {
    return error.offline
      ? { kind: "offline", ...errors.offline, canRetry: true }
      : { kind: "network", ...errors.network, canRetry: true };
  }
  if (error instanceof TimeoutError) {
    return { kind: "timeout", ...errors.timeout, canRetry: true };
  }
  if (error instanceof HttpError) {
    if (error.status === 429) {
      return { kind: "rate-limited", ...errors.rateLimited, canRetry: true };
    }
    if (error.status >= 500) {
      return { kind: "server", ...errors.server, canRetry: true };
    }
    if (error.status === 404) {
      return { kind: "not-found", ...errors.notFound, canRetry: false };
    }
    // Other 4xx: the server understood and said no, and often says why.
    // That reason arrives already written in English. A real API would send an error code
    // ("card_declined") instead, and each language would hold the words for it here.
    return {
      kind: "rejected",
      title: error.serverMessage ?? errors.rejected.title,
      hint: errors.rejected.hint,
      canRetry: false,
    };
  }
  return { kind: "unknown", ...errors.unknown, canRetry: true };
}

// The title and the hint as one line, for places with room for a single message.
// A server's own message may already end with a full stop, so it is not doubled.
export function describeErrorAsSentence(error: unknown, errors: ErrorMessages) {
  const { title, hint } = describeError(error, errors);
  return `${title.replace(/\.$/, "")}. ${hint}`;
}
