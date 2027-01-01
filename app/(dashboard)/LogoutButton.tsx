"use client";

import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(auth);
    router.replace("/login");
  }

  return (
    <button onClick={handleLogout} className={className}>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="admin-logout-icon">
        <path d="M8 3.5H4.5v13H8M11 6l4 4-4 4M6.5 10H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="admin-sidebar-copy">Sign out</span>
    </button>
  );
}