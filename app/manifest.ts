import type { MetadataRoute } from "next";

import { THEME_COLORS } from "@/lib/theme-colors";

// The browser reads this file to decide if the site can be installed, and what the
// installed app is called, looks like and opens on.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cartwheel",
    short_name: "Cartwheel",
    description: "A small online shop, built to learn frontend system design.",
    start_url: "/",
    // "standalone" opens the app in its own window, without the browser's address bar.
    display: "standalone",
    // A manifest holds one colour, so it uses the light page. The browser toolbar on the web
    // follows the visitor's theme instead (see viewport in the layout).
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        // "maskable" icons keep the picture inside a safe middle area, so phones
        // can crop the edges into a circle or a rounded square without cutting it.
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
