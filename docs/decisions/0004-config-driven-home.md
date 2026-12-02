# 0004. The home page is drawn from a config file

Status: Accepted
Date: 2026-12-02

## Context

The home page was a fixed block of markup. Moving a section, dropping one or adding a second featured list meant editing a component, and the people who decide the order of the home page are not always the people who write React.

## Decision

- `config/home.json` lists the sections in order: `{ "type": "hero" }`, `{ "type": "featuredProducts", "count": 4, "category": "Home" }`, `{ "type": "categories" }`.
- A small registry in `features/home/home-sections.tsx` maps each `type` to what it draws. Adding a kind of section is one component plus one line in the registry.
- `readHomeConfig` (`features/home/home-config.ts`) checks the file by hand where it enters the code, because nobody should trust a file a person edited. A broken entry or an unknown `type` is skipped and logged with `log("warn", "home", ...)`, including its position in the file. The rest of the page still draws.
- The file holds structure, not words. Headings come from the message files (`home.sections.*`), so every section is translated.
- The page stays a Server Component. `HomeSections` uses `"use cache"` with `cacheLife("hours")` and reads the language inside, so each language keeps its own saved copy, as the products page does.

## Consequences

- Reordering, removing or adding a section is a JSON edit. Nothing else changes.
- The file is bundled at build time, so a change needs a rebuild (the dev server reloads at once), and a built page can be up to an hour old.
- The warnings appear in the server log when the page is built, not on the page. That is deliberate: visitors should never see a config mistake.
- The check covers only the three settings in use. If the config grows, replace it with a schema library; do not stretch the hand-written function.

## Alternatives rejected

- **A headless CMS.** The right tool when non-developers edit content every day. Too much for a list of three words.
- **Fetching the config at runtime.** Adds a request, a delay and a new way for the home page to fail.
- **A schema library (zod).** One more dependency to validate three fields.
- **Free text in the config** (the headings written in the JSON). It would skip translation and put words in two places.
