import { endSession } from "@/lib/auth";

// POST /api/logout
// It is a POST on purpose: a link or an image on another site can start a GET, and
// that must never be able to log you out.
export async function POST() {
  await endSession();
  return Response.json({ ok: true });
}
