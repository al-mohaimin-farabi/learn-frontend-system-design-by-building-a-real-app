import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  filtersToHref,
  SORT_OPTIONS,
  type ProductFilters,
} from "@/lib/product-filters";

// The filter and sort buttons are plain links to a URL. They work before any
// JavaScript has loaded, the Back button undoes them, and the address can be shared.
// It has no state, so the server draws it too.
export function ProductToolbar({
  categories,
  filters,
}: {
  categories: string[];
  filters: ProductFilters;
}) {
  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => (
          <Button
            key={category}
            asChild
            variant={category === filters.category ? "default" : "outline"}
            className="h-11 px-4"
          >
            <Link
              href={filtersToHref({ ...filters, category })}
              scroll={false}
              aria-current={category === filters.category ? "true" : undefined}
            >
              {category}
            </Link>
          </Button>
        ))}
      </div>
      <div
        role="group"
        aria-label="Sort products"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-sm text-muted-foreground">Sort by</span>
        {SORT_OPTIONS.map((option) => (
          <Button
            key={option.value}
            asChild
            variant={option.value === filters.sort ? "default" : "outline"}
            className="h-11 px-4"
          >
            <Link
              href={filtersToHref({ ...filters, sort: option.value })}
              scroll={false}
              aria-current={option.value === filters.sort ? "true" : undefined}
            >
              {option.label}
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}
