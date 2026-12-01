import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { CartSync } from "@/components/cart-sync";
import { OfflineBanner } from "@/components/offline-banner";
import { PromoBanner } from "@/components/promo-banner";
import { SkipLink } from "@/components/skip-link";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { WishlistSync } from "@/components/wishlist-sync";

import "./globals.css";

// next/font downloads Inter when you build, and serves it from your own site.
// It also sizes a fallback font to match, so the text does not jump when Inter arrives.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  // Every page names itself: "Products · Cartwheel". The tab, the history and a screen
  // reader announcing a new page all use it, so "Cartwheel" on every page would tell nobody anything.
  title: { default: "Cartwheel", template: "%s · Cartwheel" },
  description: "A small online shop, built to learn frontend system design.",
  // The tab icon and the iPhone home-screen icon reuse the same pictures as the manifest.
  icons: {
    icon: { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    apple: { url: "/icons/icon-192.png", sizes: "192x192" },
  },
};

// Colours the browser's own toolbar on phones to match the installed app.
export const viewport: Viewport = {
  themeColor: "#171717",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <CartSync />
        <WishlistSync />
        <ServiceWorkerRegister />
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
        <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
          Cartwheel is a practice shop. Nothing here is really for sale.
        </footer>
        {/* Toasts are announced to screen readers (the area is a polite live region). They
            stay 8 seconds instead of 4, so there is time to read them, and have a close
            button so nobody has to wait for them to go away. */}
        <Toaster theme="light" closeButton duration={8000} />
      </body>
    </html>
  );
}
