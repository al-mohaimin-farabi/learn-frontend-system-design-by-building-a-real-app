import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { CartSync } from "@/components/cart-sync";
import { OfflineBanner } from "@/components/offline-banner";
import { PromoBanner } from "@/components/promo-banner";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { WishlistSync } from "@/components/wishlist-sync";

import "./globals.css";

// next/font downloads Inter when you build, and serves it from your own site.
// It also sizes a fallback font to match, so the text does not jump when Inter arrives.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Cartwheel",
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
        <CartSync />
        <WishlistSync />
        <ServiceWorkerRegister />
        <OfflineBanner />
        <PromoBanner />
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
          {children}
        </main>
        <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
          Cartwheel is a practice shop. Nothing here is really for sale.
        </footer>
        <Toaster theme="light" />
      </body>
    </html>
  );
}
