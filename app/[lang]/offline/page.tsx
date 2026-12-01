import type { Metadata } from "next";

import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { common } = await getDictionary();
  return { title: common.offline.title };
}

// The service worker shows this when you open a page it has never saved while offline.
// It is static, so it is built once for each language and saved when the worker installs.
export default async function OfflinePage() {
  const { common } = await getDictionary();

  return (
    <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">
        {common.offline.title}
      </h1>
      <p className="text-muted-foreground">{common.offline.body}</p>
      <Button asChild className="h-11">
        <LocalizedLink href="/products">{common.offline.back}</LocalizedLink>
      </Button>
    </div>
  );
}
