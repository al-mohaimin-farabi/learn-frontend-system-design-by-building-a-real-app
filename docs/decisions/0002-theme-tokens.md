# 0002. Colours are tokens, and the theme is chosen before the first paint

Status: Accepted
Date: 2026-12-02

## Context

Most components already used semantic classes such as `bg-background`, but a few colours were written by hand: the toasts were forced to `theme="light"`, the dialog backdrop was `bg-black/10`, and the browser toolbar colour `#171717` appeared in two files. There was no way to switch theme, and some grey pairs were below the WCAG AA contrast ratio (4.5:1 for text, 3:1 for the edge of a form field and the focus ring).

## Decision

- Every colour is a CSS variable in `app/globals.css`, with a light value in `:root` and a dark one in `.dark`. Components only use the token classes (`bg-background`, `text-muted-foreground`, `border-destructive`, `bg-overlay`).
- The theme is "system", "light" or "dark", handled by `next-themes` with `attribute="class"` (matching shadcn's `.dark`). "System" is the default. A header menu (`components/theme-toggle.tsx`) changes it, and the choice is saved in the browser.
- `next-themes` writes a small inline script into the page that sets the class on `<html>` before anything is drawn, so there is no flash of the wrong theme. `<html>` has `suppressHydrationWarning` because the server cannot know the class.
- Browsers read two colours outside CSS: the toolbar colour (`<meta name="theme-color">`) and the web app manifest. They cannot read variables, so those values sit in one file, `lib/theme-colors.ts`, next to a note to keep them in step with `--background`.
- `pnpm check:colors` fails when a hex colour, a colour function, a fixed Tailwind colour (`bg-white`, `text-gray-600`) or an inline style colour appears in `app/`, `features/` or `components/`. A shadcn component added later with a hardcoded colour fails it too.
- Contrast was measured for every pair the app uses, in both themes, and four tokens changed: light `--muted-foreground` 0.556 to 0.52 (4.3:1 became 5.1:1 on a muted panel), light `--destructive` 0.577 to 0.55, light `--ring` 0.708 to 0.6 (2.6:1 became 3.9:1), and dark `--input` from 15% white (1.5:1) to grey 0.52 (3.6:1).

## Consequences

- A new theme is a new block of variables, with no component edited.
- The toasts follow the theme, because Sonner reads it from `next-themes`.
- The toolbar colour follows the device's setting, not the menu choice, because it is a `media` query. The manifest holds a single colour, so an installed app opens on a light splash screen.
- The inline script needs `'unsafe-inline'` in the Content Security Policy. It is already there (chapter 6). A nonce would force every page to be built on each visit.
- Dark form fields now have a visible edge, and their fill is a little lighter than before.

## Alternatives rejected

- **`dark:` variants with palette classes on every component.** Each component then carries two colours, and a check cannot tell a mistake from a choice.
- **Follow `prefers-color-scheme` only.** Simple, but a visitor cannot override it.
- **Choose the theme in `useEffect`.** The page is drawn light first, then flips: a visible flash.
