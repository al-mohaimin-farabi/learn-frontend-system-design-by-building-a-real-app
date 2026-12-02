"use client";

import { useEffect } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { reportError } from "@/features/monitoring";

// Shown instead of a blank page when something on a page crashes while it is drawn.
// Only that page is replaced: the header and footer around it keep working.
// `retry` loads the page's data again and draws it again.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { errors } = useDictionary();

  // Sending the report is talking to the outside world (our server), not drawing, so it
  // belongs in an effect. It runs again only for a different error.
  useEffect(() => {
    reportError(error, "render");
  }, [error]);

  return (
    <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{errors.page.title}</h1>
      <p className="text-muted-foreground">{errors.page.body}</p>
      <Button className="h-11" onClick={retry}>
        {errors.tryAgain}
      </Button>
    </div>
  );
}
