import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const FIVE_DAYS = 60 * 60 * 24 * 5;

export async function POST(request: Request) {
  let step = "loading Firebase Admin";

  try {
    const { adminAuth } = await import("@/lib/firebase-admin");

    step = "verifying the login";
    const { idToken } = await request.json();
    const user = await adminAuth.verifyIdToken(idToken);

    step = "checking ADMIN_EMAIL";
    if (user.email !== process.env.ADMIN_EMAIL) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    step = "creating the session";
    const session = await adminAuth.createSessionCookie(idToken, {
      expiresIn: FIVE_DAYS * 1000,
    });

    (await cookies()).set("session", session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: FIVE_DAYS,
      path: "/",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Session failed while ${step}:`, message);
    return NextResponse.json({ error: `${step}: ${message}` }, { status: 500 });
  }
}

export async function DELETE() {
  (await cookies()).delete("session");
  return NextResponse.json({ ok: true });
}