import { endSession } from "@/lib/auth";
import { rejectForgedRequest } from "@/lib/csrf";

// POST /api/logout
// It is a POST on purpose: a link or an image on another site can start a GET, and
// that must never be able to log you out. It also needs the CSRF token.
export async function POST(request: Request) {
  const rejection = await rejectForgedRequest(request);
  if (rejection) return rejection;

  await endSession();
  return Response.json({ ok: true });
}
