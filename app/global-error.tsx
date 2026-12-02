"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { reportError } from "@/features/monitoring";

import "./globals.css";

// The last safety net: it catches a crash in the root layout itself, which error.tsx cannot
// (the layout wraps it). It replaces the whole document, so it brings its own <html> and
// <body>. The layout's language and translations are gone with it, so this one text is in
// English only.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    reportError(error, "render");
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center p-4">
        <div className="max-w-md space-y-3 text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="text-muted-foreground">
            The shop could not be shown. It is not your fault. Please try again.
          </p>
          <Button className="h-11" onClick={retry}>
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
