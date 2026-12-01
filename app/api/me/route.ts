import { getCurrentUser } from "@/lib/auth";

// GET /api/me   ->   { "user": { "name", "email" } }  or  { "user": null }
// How the page finds out who is logged in. The page cannot read the cookie itself,
// so it asks the server, which can.
export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    { user: user ? { name: user.name, email: user.email } : null },
    // Answers about one person, so no browser or CDN may keep it for anybody else.
    { headers: { "Cache-Control": "no-store" } },
  );
}
