// The browser's own toolbar colour (the <meta name="theme-color"> tag) and the installed
// app's colours (the manifest) cannot read CSS variables, so the two page backgrounds are
// written down here. Keep them in step with --background in app/globals.css (white in light
// mode, near-black in dark mode). This is the only place in the app that spells a colour.
export const THEME_COLORS = {
  light: "#ffffff",
  dark: "#0a0a0a",
};
