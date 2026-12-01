"use client";

import { createContext, useContext } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/messages/en";

type I18nValue = { locale: Locale; dictionary: Dictionary };

const I18nContext = createContext<I18nValue | null>(null);

// Hands the language and its texts to every Client Component below, once, from the layout.
// Server Components do not need it: they call getDictionary() themselves. Only the one
// language on screen is sent to the browser.
export function I18nProvider({
  locale,
  dictionary,
  children,
}: I18nValue & { children: React.ReactNode }) {
  return (
    <I18nContext.Provider value={{ locale, dictionary }}>
      {children}
    </I18nContext.Provider>
  );
}

function useI18n() {
  const value = useContext(I18nContext);
  if (!value)
    throw new Error("useLocale and useDictionary need an I18nProvider");
  return value;
}

export function useLocale() {
  return useI18n().locale;
}

export function useDictionary() {
  return useI18n().dictionary;
}
