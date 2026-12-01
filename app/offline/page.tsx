import Link from "next/link";

import { Button } from "@/components/ui/button";

// The service worker shows this when you open a page it has never saved while offline.
// It is static, so it is built once and saved when the worker installs.
export const metadata = { title: "You are offline" };

export default function OfflinePage() {
  return (
    <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
      <h1 className="text-2xl font-bold tracking-tight">You are offline</h1>
      <p className="text-muted-foreground">
        This page has not been saved on your device yet. Pages you have already
        opened still work. Connect to the internet to see this one.
      </p>
      <Button asChild className="h-11">
        <Link href="/products">Back to the products</Link>
      </Button>
    </div>
  );
}
