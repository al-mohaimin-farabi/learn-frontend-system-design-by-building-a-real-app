import { getSession } from "@/features/account/server";

// GET /api/me   ->   { "user": { "name", "email" }, "csrfToken": "..." }  or  { "user": null }
// How the page finds out who is logged in. The page cannot read the cookie itself,
// so it asks the server, which can. The CSRF token travels in this answer: a page on
// another site is not allowed to read it, which is exactly why it proves a request
// came from our own pages.
export async function GET() {
  const session = await getSession();
  return Response.json(
    session
      ? {
          user: { name: session.user.name, email: session.user.email },
          csrfToken: session.csrfToken,
        }
      : { user: null },
    // Answers about one person, so no browser or CDN may keep it for anybody else.
    { headers: { "Cache-Control": "no-store" } },
  );
}
