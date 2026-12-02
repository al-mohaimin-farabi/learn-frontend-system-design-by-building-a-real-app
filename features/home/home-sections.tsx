import { cacheLife } from "next/cache";
import type { ReactNode } from "react";

import homeConfig from "@/config/home.json";

import { CategoriesSection } from "./categories-section";
import { FeaturedProductsSection } from "./featured-products-section";
import { HeroSection } from "./hero-section";
import { type SectionEntry, readHomeConfig } from "./home-config";

// The registry: the word used as "type" in config/home.json, and what it draws.
// To add a kind of section: write its component, then add one line here.
const SECTIONS: Record<string, (entry: SectionEntry) => ReactNode> = {
  hero: () => <HeroSection />,
  featuredProducts: (entry) => (
    <FeaturedProductsSection
      count={entry.count ?? 4}
      category={entry.category}
    />
  ),
  categories: () => <CategoriesSection />,
};

// The home page is whatever config/home.json lists, in that order. Reordering, removing or
// adding a section is an edit to the file; no component changes.
export async function HomeSections() {
  // Built once and reused, like the product list. The language is read inside, so each
  // language keeps its own saved copy.
  "use cache";
  cacheLife("hours");

  return (
    <div className="space-y-8">
      {readHomeConfig(homeConfig, Object.keys(SECTIONS)).map((entry, index) => (
        <div key={`${entry.type}-${index}`}>{SECTIONS[entry.type](entry)}</div>
      ))}
    </div>
  );
}
