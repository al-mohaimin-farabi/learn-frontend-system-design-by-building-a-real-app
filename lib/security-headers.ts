// The security headers every response carries. They are rules the server hands to the
// browser, which then refuses to do dangerous things even if our code has a mistake.
// This file has no imports from the app, because next.config.ts reads it.

const isDevelopment = process.env.NODE_ENV === "development";
const isProduction = process.env.NODE_ENV === "production";

// Content Security Policy: a list of where each kind of thing may come from.
// Anything not allowed is blocked, and the browser's Console says which rule did it.
const contentSecurityPolicy = [
  // Everything not named below may only come from our own site.
  "default-src 'self'",
  // Scripts only from our own files, plus the small inline scripts Next.js writes into
  // every page. Scripts from other sites (the usual XSS payload: <script src="evil.js">)
  // are blocked. Inline scripts still run, which is the weak spot: a strict policy needs
  // a fresh "nonce" on every page, and that forces every page to be built on each visit,
  // which would undo the static pages from chapter 1. Development also needs eval.
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  // Styles may be inline, because UI libraries add style attributes while they run.
  // That is a weaker rule than for scripts: a style cannot run code.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // fetch, EventSource (live stock) and other requests: our own server only.
  "connect-src 'self'",
  // The service worker (step 5.3) is a script from our own site.
  "worker-src 'self'",
  "manifest-src 'self'",
  // No plugins such as Flash or Java applets.
  "object-src 'none'",
  // An injected <base> tag could redirect every relative link to an attacker.
  "base-uri 'self'",
  // Forms may only send data to our own site.
  "form-action 'self'",
  // No other site may put ours in a frame (clickjacking).
  "frame-ancestors 'none'",
].join("; ");

export const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Don't guess a file's type from its contents: a "picture" that is really a script
  // must not run.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // The older way to say "no frames", for browsers that predate frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  // Other sites learn only that the visit came from us, not which page or address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The shop uses none of these, so nothing on the page (or in a frame) can ask for them.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // A page of ours that opens another site, or is opened by one, gets no shared window.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Tell browsers to use HTTPS for two years. Only sent in production, and browsers
  // ignore it over plain http, so it cannot lock you out of http://localhost.
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];
