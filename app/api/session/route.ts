import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

const FIVE_DAYS = 60 * 60 * 24 * 5;

export async function POST(request: Request) {
  const { idToken } = await request.json();
  const user = await adminAuth.verifyIdToken(idToken).catch((error) => {
    console.error("verifyIdToken failed:", error.message);
    return null;
  });

  if (!user) {
    return NextResponse.json(
      {
        error:
          "Firebase could not verify the sign-in token. Check that the client and server use the same Firebase project.",
      },
      { status: 401 }
    );
  }

  if (user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json(
      {
        error: "This account is not authorized as the admin. Check the ADMIN_EMAIL setting.",
      },
      { status: 403 }
    );
  }

  let session: string;
  try {
    session = await adminAuth.createSessionCookie(idToken, {
      expiresIn: FIVE_DAYS * 1000,
    });
  } catch (error: unknown) {
    console.error("createSessionCookie failed:", error);
    return NextResponse.json(
      { error: "Firebase Admin could not create a session. Check the server credentials and logs." },
      { status: 500 }
    );
  }

  (await cookies()).set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: FIVE_DAYS,
    path: "/",
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  (await cookies()).delete("session");
  return NextResponse.json({ ok: true });
}