"use client";

import { useDictionary } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import {
  ALL_CATEGORIES,
  filtersToHref,
  SORT_VALUES,
  type ProductFilters,
} from "@/lib/product-filters";

// The filter and sort buttons are plain links to a URL. They work before any
// JavaScript has loaded, the Back button undoes them, and the address can be shared.
// It reads the language from the page, which is why it is a Client Component: the server still
// draws it into the HTML, and the code is already in the browser because the product grid uses it.
export function ProductToolbar({
  categories,
  filters,
}: {
  categories: string[];
  filters: ProductFilters;
}) {
  const { toolbar } = useDictionary().products;

  return (
    <div className="space-y-3">
      <div
        role="group"
        aria-label={toolbar.categoryGroup}
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => (
          <Button
            key={category}
            asChild
            variant={category === filters.category ? "default" : "outline"}
            className="h-11 px-4"
          >
            <LocalizedLink
              href={filtersToHref({ ...filters, category })}
              scroll={false}
              aria-current={category === filters.category ? "true" : undefined}
            >
              {/* "All" is ours and is translated. The other names come from the product
                  data, which stays as it is: translating a catalogue is a content job. */}
              {category === ALL_CATEGORIES ? toolbar.allCategories : category}
            </LocalizedLink>
          </Button>
        ))}
      </div>
      <div
        role="group"
        aria-label={toolbar.sortGroup}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-sm text-muted-foreground">{toolbar.sortBy}</span>
        {SORT_VALUES.map((value) => (
          <Button
            key={value}
            asChild
            variant={value === filters.sort ? "default" : "outline"}
            className="h-11 px-4"
          >
            <LocalizedLink
              href={filtersToHref({ ...filters, sort: value })}
              scroll={false}
              aria-current={value === filters.sort ? "true" : undefined}
            >
              {toolbar.sort[value]}
            </LocalizedLink>
          </Button>
        ))}
      </div>
    </div>
  );
}
