"use client";

import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(auth);
    router.replace("/login");
  }

  return (
    <button onClick={handleLogout} className="w-fit rounded border px-4 py-2">
      Sign out
    </button>
  );
}