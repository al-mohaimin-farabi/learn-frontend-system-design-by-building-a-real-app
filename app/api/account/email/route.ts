import { changeEmail, getCurrentUser } from "@/lib/auth";
import { rejectForgedRequest } from "@/lib/csrf";

// A simple shape check: something, an @, something, a dot, something. Real proof that an
// address works is a link sent to it, which a fake shop cannot do.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/account/email   body: { "email": "new@example.com" }
// Needs the session cookie AND the x-csrf-token header. Changing an email is a classic
// forgery target: whoever controls the email can reset the password.
export async function POST(request: Request) {
  const rejection = await rejectForgedRequest(request);
  if (rejection) return rejection;

  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Log in first." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const looksLikeEmail = EMAIL_SHAPE.test(email);
  if (!looksLikeEmail || email.length > 100) {
    return Response.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const updated = changeEmail(user.id, email);
  return Response.json({
    user: { name: updated?.name, email: updated?.email },
  });
}
