import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

// The fake login system. It runs on the server only. A real shop would keep users in a
// database with hashed passwords, and sessions in a database or Redis.

export type User = { id: string; name: string; email: string };

type Session = { token: string; userId: string };

export const SESSION_COOKIE = "cartwheel_session";
const SESSION_SECONDS = 60 * 60 * 8;

// One practice account, shown on the login page. Never put a real password in code.
const DEMO_PASSWORD = "cartwheel123";
const DEMO_USER: User = {
  id: "u1",
  name: "Sam Rivera",
  email: "sam@cartwheel.test",
};

// On `globalThis` so every API route sees the same people and sessions. Gone on restart.
const globalForAuth = globalThis as unknown as {
  users?: Map<string, User>;
  sessions?: Map<string, Session>;
};
const users = (globalForAuth.users ??= new Map([[DEMO_USER.id, DEMO_USER]]));
const sessions = (globalForAuth.sessions ??= new Map<string, Session>());

// Compares two secrets without stopping at the first different character, because
// the time that takes could tell an attacker how many characters were right.
// Hashing first makes both the same length, which timingSafeEqual requires.
function sameSecret(first: string, second: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(first), hash(second));
}

/** The user for these details, or undefined. It never says which of the two was wrong. */
export function checkLogin(email: string, password: string) {
  const user = [...users.values()].find(
    (candidate) => candidate.email === email.trim().toLowerCase(),
  );
  // Still compare when the email is unknown, so both failures take the same time.
  const passwordMatches = sameSecret(password, DEMO_PASSWORD);
  return user && passwordMatches ? user : undefined;
}

/** Starts a session and puts its random token in a cookie the browser keeps. */
export async function startSession(user: User) {
  // 32 random bytes: nobody can guess it, unlike an id such as "u1" or a counter.
  const token = randomBytes(32).toString("hex");
  sessions.set(token, { token, userId: user.id });

  (await cookies()).set(SESSION_COOKIE, token, {
    // JavaScript on the page cannot read this cookie, so an injected script can't steal it.
    httpOnly: true,
    // Sent on our own pages, and on a link someone follows to us, but not on forms or
    // requests started by other sites.
    sameSite: "lax",
    // Only over HTTPS when the shop is live. (localhost counts as safe in browsers.)
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

/** The logged-in user for this request, read from the cookie. Undefined when logged out. */
export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? sessions.get(token) : undefined;
  return session ? users.get(session.userId) : undefined;
}

export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  // The server forgets the token, so a copied cookie stops working too.
  if (token) sessions.delete(token);
  cookieStore.delete(SESSION_COOKIE);
}
