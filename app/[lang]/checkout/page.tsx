import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutPage, NewCheckoutPage } from "@/features/checkout";
import { flagFromQuery, getVisitorId, isEnabled } from "@/lib/flags";

// Which checkout a visitor sees is decided here, on the server, before any HTML is sent.
// The old one is never drawn and then swapped, so there is no flicker.
// Reading the visitor's cookie makes this part of the page per-visitor, so it sits inside a
// Suspense boundary: the rest of the page stays prebuilt and only this part waits.
async function CheckoutForThisVisitor({
  searchParams,
}: {
  searchParams: PageProps<"/[lang]/checkout">["searchParams"];
}) {
  const query = await searchParams;
  const useNewCheckout =
    flagFromQuery("newCheckout", query) ??
    isEnabled("newCheckout", await getVisitorId());

  // data-checkout names the version on the page itself, so a test (or curl) can tell which one
  // was sent without looking at what it draws.
  return useNewCheckout ? (
    <div data-checkout="single-page">
      <NewCheckoutPage />
    </div>
  ) : (
    <div data-checkout="classic">
      <CheckoutPage />
    </div>
  );
}

export default function CheckoutRoute({
  searchParams,
}: PageProps<"/[lang]/checkout">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full max-w-md" />}>
      <CheckoutForThisVisitor searchParams={searchParams} />
    </Suspense>
  );
}
