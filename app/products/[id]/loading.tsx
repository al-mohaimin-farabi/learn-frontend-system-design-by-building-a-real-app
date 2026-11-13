import { Skeleton } from "@/components/ui/skeleton";

// Shown while the product page works out which product the address asks for.
export default function Loading() {
  return <Skeleton className="h-96 w-full" />;
}
