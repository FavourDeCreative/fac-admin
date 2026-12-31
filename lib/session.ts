import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "./firebase-admin";

export async function requireAdmin() {
  const session = (await cookies()).get("session")?.value;
  if (!session) redirect("/login");

  const user = await adminAuth.verifySessionCookie(session, true).catch(() => null);
  if (!user || user.email !== process.env.ADMIN_EMAIL) redirect("/login");

  return user;
}