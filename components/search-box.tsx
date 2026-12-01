"use client";

import { useEffect, useRef, useState } from "react";

import { ErrorNotice } from "@/components/error-notice";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { ProductList } from "@/components/product-list";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/fake-api";
import { fetchJson } from "@/lib/fetch-json";
import { fill, plural } from "@/lib/i18n/message";

const PAUSE_MS = 300;

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; term: string; products: Product[] }
  | { status: "error"; term: string; error: unknown };

export function SearchBox() {
  const locale = useLocale();
  const { search: messages } = useDictionary().products;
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
        <span className="mb-1 block font-medium">{messages.label}</span>
        <Input
          type="search"
          dir="auto"
          className="h-11"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          // The examples stay in English in every language: the products are searched by their
          // English names and descriptions, so Spanish or Arabic words would find nothing.
          placeholder={messages.placeholder}
          autoComplete="off"
        />
      </label>

      <div aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
        {search.status === "loading" && messages.searching}
        {search.status === "done" &&
          (search.products.length === 0
            ? fill(messages.noMatch, { term: search.term })
            : // The count picks the wording ("1 product" or "2 products"), then the term goes in.
              fill(plural(locale, messages.results, search.products.length), {
                term: search.term,
              }))}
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
