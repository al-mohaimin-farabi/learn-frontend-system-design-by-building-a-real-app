import "server-only";

import { createHmac } from "node:crypto";

// Talks to the (pretend) payment company. The line above makes the build fail if any
// code that runs in the browser imports this file, so the key below can never be
// bundled into JavaScript that every visitor downloads.

// A secret key proves the request comes from our server. Anyone who holds it can charge
// cards and issue refunds as us, so it lives only on the server, in an environment
// variable (see .env.example), and never in the code.
function readSecretKey() {
  const key = process.env.PAYMENT_SECRET_KEY;
  if (!key) {
    throw new Error(
      "PAYMENT_SECRET_KEY is missing. Copy .env.example to .env.local, then restart the server.",
    );
  }
  return key;
}

/** A receipt code only our server can produce, so nobody can invent a paid order. */
export function signReceipt(orderId: string) {
  return createHmac("sha256", readSecretKey())
    .update(orderId)
    .digest("hex")
    .slice(0, 16);
}
