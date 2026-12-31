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

  console.log("Login email:", user?.email, "| ADMIN_EMAIL:", process.env.ADMIN_EMAIL);

  if (!user || user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
}

export async function DELETE() {
  (await cookies()).delete("session");
  return NextResponse.json({ ok: true });
}