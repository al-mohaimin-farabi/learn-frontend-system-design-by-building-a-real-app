"use client";

import { Button } from "@/components/ui/button";

// Shown instead of a blank page when something on a page crashes while it is drawn.
// Only that page is replaced: the header and footer around it keep working.
// `retry` loads the page's data again and draws it again.
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">
        Something went wrong
      </h1>
      <p className="text-muted-foreground">
        This page could not be shown. It is not your fault. You can try again,
        or go somewhere else in the shop.
      </p>
      <Button className="h-11" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
