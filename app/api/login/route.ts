import { checkLogin, startSession } from "@/features/account/server";

// POST /api/login   body: { "email": "sam@cartwheel.test", "password": "cartwheel123" }
// On success it answers the user and a CSRF token, and sets the session cookie (HttpOnly).
export async function POST(request: Request) {
  // Never trust the body: it may be missing, not JSON, or the wrong type.
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || email.length > 100 || password.length > 100) {
    return Response.json(
      { error: "Enter your email and password." },
      { status: 400 },
    );
  }

  const user = checkLogin(email, password);
  if (!user) {
    // One message for both mistakes, so nobody can use this form to find out
    // which emails have an account.
    return Response.json(
      { error: "The email or password is wrong." },
      { status: 401 },
    );
  }

  const csrfToken = await startSession(user);
  return Response.json({
    user: { name: user.name, email: user.email },
    csrfToken,
  });
}
