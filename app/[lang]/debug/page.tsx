import type { Metadata } from "next";

import { DebugPanel } from "@/features/monitoring";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { monitoring } = await getDictionary();
  // A page for developers: search engines have no reason to list it.
  return { title: monitoring.debug.title, robots: { index: false } };
}

export default async function DebugPage() {
  const { monitoring } = await getDictionary();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {monitoring.debug.title}
      </h1>
      <p className="max-w-prose text-muted-foreground">
        {monitoring.debug.intro}
      </p>
      <DebugPanel />
      <p className="text-sm text-muted-foreground">
        {monitoring.debug.list}{" "}
        <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5 font-mono">
          /api/errors
        </code>
      </p>
    </div>
  );
}
