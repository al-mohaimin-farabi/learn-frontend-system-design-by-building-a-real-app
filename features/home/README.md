# home

## What it owns

The home page's sections and the order they appear in. The order comes from `config/home.json`, read by `readHomeConfig` (which checks it by hand and skips what is broken) and drawn by the registry in `home-sections.tsx`. Sections today: `hero`, `featuredProducts` (`count` from 1 to 12, optional `category`) and `categories`. See decision 0004.

## Public API

Only `server.ts`. The page is drawn on the server, so there is nothing for the browser to import.

| Export         | What it is                                         |
| -------------- | -------------------------------------------------- |
| `HomeSections` | The whole home page body, cached for hours         |

## Adding a section

1. Write its component in this folder.
2. Add one line to `SECTIONS` in `home-sections.tsx`.
3. Use its `type` in `config/home.json`. If it reads a new setting, teach `findProblem` in `home-config.ts` about it.

## Must not import

- `cart`, `checkout`, `reviews`. It reaches the product cards through `@/features/products`.
- Any file inside another feature.

## How to test it by hand

1. Open `/en`. You see the hero, then "Featured products", then "Shop by category".
2. Swap the first two entries in `config/home.json` and reload (a production build needs `pnpm build` first). The order changes and no code does.
3. Add `{ "type": "featuredProducts", "count": 2, "category": "Home" }`. A second list appears, titled "Featured in Home".
4. Add `{ "type": "newsletter" }`, which does not exist. The page still draws, and the terminal logs a warning with the entry's position.
5. Check `/es` and `/ar`: the headings are translated.
