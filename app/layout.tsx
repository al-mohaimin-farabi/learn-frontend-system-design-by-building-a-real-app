import type { Metadata } from "next";

import { CartProvider } from "@/components/cart-provider";
import { PromoBanner } from "@/components/promo-banner";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: "Cartwheel",
  description: "A small online shop, built to learn frontend system design.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* The font is fetched from Google: first this stylesheet, then the font file. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <PromoBanner />
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
            {children}
          </main>
          <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
            Cartwheel is a practice shop. Nothing here is really for sale.
          </footer>
          <Toaster theme="light" />
        </CartProvider>
      </body>
    </html>
  );
}
