"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES } from "@/lib/i18n/config";
import { switchLocaleInPath } from "@/lib/i18n/href";

// One link per language, each going to the same page in that language.
// Real links, not a menu that runs code: they work with the keyboard, open in a new tab, and
// search engines can follow them. Each name is written in its own language and marked with
// lang, so a screen reader says "Español" with Spanish pronunciation.
export function LanguageSwitcher() {
  const pathname = usePathname();
  const currentLocale = useLocale();
  const dictionary = useDictionary();

  return (
    <nav aria-label={dictionary.common.language} className="flex items-center">
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={switchLocaleInPath(pathname, locale)}
          lang={locale}
          hrefLang={locale}
          aria-current={locale === currentLocale ? "true" : undefined}
          // Remember the choice, so a bare address opens in this language next time.
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={`flex h-11 items-center rounded-lg px-2 text-sm hover:bg-muted ${
            locale === currentLocale
              ? "font-semibold underline underline-offset-4"
              : ""
          }`}
        >
          {LOCALE_NAMES[locale]}
        </Link>
      ))}
    </nav>
  );
}
