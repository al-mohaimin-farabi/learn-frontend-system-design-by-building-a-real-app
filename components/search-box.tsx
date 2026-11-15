"use client";

import { useEffect, useRef, useState } from "react";

import { ErrorNotice } from "@/components/error-notice";
import { ProductList } from "@/components/product-list";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/fake-api";
import { fetchJson } from "@/lib/fetch-json";

const PAUSE_MS = 300;

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; term: string; products: Product[] }
  | { status: "error"; term: string; error: unknown };

export function SearchBox() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "idle" });
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const inFlight = useRef<AbortController | undefined>(undefined);

  async function runSearch(term: string) {
    const controller = new AbortController();
    inFlight.current = controller;
    try {
      // Searching only reads, so it is safe to try again if it fails.
      const products = await fetchJson<Product[]>(
        `/api/search?q=${encodeURIComponent(term)}`,
        { signal: controller.signal, retries: 2, timeoutMs: 6000 },
      );
      setSearch({ status: "done", term, products });
    } catch (error) {
      // A cancelled request is not a failure: a newer search replaced it.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setSearch({ status: "error", term, error });
    }
  }

  function handleChange(text: string) {
    setQuery(text);

    // Typing again cancels both the wait and any request already on its way.
    clearTimeout(pauseTimer.current);
    inFlight.current?.abort();

    const term = text.trim();
    if (!term) {
      setSearch({ status: "idle" });
      return;
    }
    setSearch({ status: "loading" });
    // Search only once the visitor pauses, not on every key.
    pauseTimer.current = setTimeout(() => runSearch(term), PAUSE_MS);
  }

  // Stop a pending search if the visitor leaves the page.
  useEffect(
    () => () => {
      clearTimeout(pauseTimer.current);
      inFlight.current?.abort();
    },
    [],
  );

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Search products</span>
        <Input
          type="search"
          className="h-11"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Try candle, lamp or bag"
          autoComplete="off"
        />
      </label>

      <div aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
        {search.status === "loading" && "Searching…"}
        {search.status === "done" &&
          (search.products.length === 0
            ? `No products match "${search.term}".`
            : `${search.products.length} ${search.products.length === 1 ? "product" : "products"} for "${search.term}"`)}
      </div>

      {search.status === "error" && (
        <ErrorNotice
          error={search.error}
          onRetry={() => {
            setSearch({ status: "loading" });
            runSearch(search.term);
          }}
        />
      )}

      {search.status === "done" && search.products.length > 0 && (
        <ProductList products={search.products} />
      )}
    </div>
  );
}
