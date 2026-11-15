"use client";

import { Button } from "@/components/ui/button";
import { describeError } from "@/lib/describe-error";

// A friendly message for a failed request, with a way to try again.
export function ErrorNotice({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  const { title, hint, canRetry } = describeError(error);

  return (
    <div
      role="alert"
      className="space-y-2 rounded-lg border border-destructive/40 p-3 text-sm"
    >
      <p className="font-semibold text-destructive">{title}</p>
      <p className="text-muted-foreground">{hint}</p>
      {canRetry && onRetry && (
        <Button variant="outline" className="h-11" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
