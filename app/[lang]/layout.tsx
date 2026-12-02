import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";

import { I18nProvider } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { OfflineBanner } from "@/components/offline-banner";
import { PromoBanner } from "@/components/promo-banner";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";
import { Toaster } from "@/components/ui/sonner";
import { CartSync } from "@/features/cart";
import { ErrorListeners, WebVitalsReporter } from "@/features/monitoring";
import { WishlistSync } from "@/features/wishlist";
import { DIRECTIONS, LOCALES } from "@/lib/i18n/config";
import { getDictionary, getLocale } from "@/lib/i18n/dictionary";
import { THEME_COLORS } from "@/lib/theme-colors";

import "../globals.css";

// next/font downloads Inter when you build, and serves it from your own site.
// It also sizes a fallback font to match, so the text does not jump when Inter arrives.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// The description is shown by search engines, so it is written in the page's language.
export async function generateMetadata(): Promise<Metadata> {
  const { common } = await getDictionary();
  return {
    // Every page names itself: "Products · Cartwheel". The tab, the history and a screen
    // reader announcing a new page all use it, so "Cartwheel" on every page would tell nobody anything.
    title: {
      default: common.site.name,
      template: `%s · ${common.site.name}`,
    },
    description: common.site.description,
    // The tab icon and the iPhone home-screen icon reuse the same pictures as the manifest.
    icons: {
      icon: { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      apple: { url: "/icons/icon-192.png", sizes: "192x192" },
    },
  };
}

// Colours the browser's own toolbar on phones to match the page. The browser picks the one
// that fits the device's light or dark setting.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

// Every language gets its own pages, built ahead of time.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const dictionary = await getDictionary();

  return (
    // lang tells browsers and screen readers which language the page is in, so a screen
    // reader pronounces it correctly and the browser offers the right translation and spell-check.
    // suppressHydrationWarning: before the page is drawn, a small script from next-themes adds
    // the "dark" class to this tag when the visitor wants it. The server cannot know that, so
    // React is told not to complain that the tag differs from what it sent.
    <html
      lang={locale}
      dir={DIRECTIONS[locale]}
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        {/* attribute="class" matches the .dark selector in globals.css. "system" is the first
            choice, so a visitor who never opens the theme menu gets their device's setting.
            disableTransitionOnChange stops every colour from fading while the theme flips. */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider locale={locale} dictionary={dictionary}>
            <SkipLink />
            <CartSync />
            <WishlistSync />
            <ServiceWorkerRegister />
            <ErrorListeners />
            <WebVitalsReporter />
            <OfflineBanner />
            <PromoBanner />
            <SiteHeader />
            {/* tabIndex -1 lets the skip link move focus here, so the next Tab starts inside the content. */}
            <main
              id="main-content"
              tabIndex={-1}
              className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 focus:outline-none"
            >
              {children}
            </main>
            <footer className="space-y-2 border-t px-4 py-6 text-center text-sm text-muted-foreground">
              <p>{dictionary.common.site.footer}</p>
              <nav
                aria-label={dictionary.monitoring.footer.label}
                className="flex justify-center gap-4"
              >
                <LocalizedLink
                  href="/stats"
                  className="inline-flex h-11 items-center underline underline-offset-4"
                >
                  {dictionary.monitoring.footer.stats}
                </LocalizedLink>
                <LocalizedLink
                  href="/debug"
                  className="inline-flex h-11 items-center underline underline-offset-4"
                >
                  {dictionary.monitoring.footer.debug}
                </LocalizedLink>
              </nav>
            </footer>
            {/* Toasts are announced to screen readers (the area is a polite live region). They
            stay 8 seconds instead of 4, so there is time to read them, and have a close
            button so nobody has to wait for them to go away. */}
            <Toaster closeButton duration={8000} dir={DIRECTIONS[locale]} />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
