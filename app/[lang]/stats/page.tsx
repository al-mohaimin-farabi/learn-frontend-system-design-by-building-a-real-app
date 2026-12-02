import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { StatsView } from "@/features/monitoring/server";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { monitoring } = await getDictionary();
  return { title: monitoring.stats.title };
}

// The title and the explanation are built ahead of time. The numbers change with every visit,
// so StatsView is drawn for each request, inside Suspense.
export default async function StatsPage() {
  const { monitoring } = await getDictionary();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">
        {monitoring.stats.title}
      </h1>
      <p className="max-w-prose text-muted-foreground">
        {monitoring.stats.intro}
      </p>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <StatsView />
      </Suspense>
    </div>
  );
}
