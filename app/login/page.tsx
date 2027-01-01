"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

function getFirebaseErrorMessage(code: string) {
  switch (code) {
    case "auth/invalid-credential":
      return "Email or password is incorrect.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/user-disabled":
      return "This account is disabled. Contact the administrator.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Wait a while and try again.";
    case "auth/network-request-failed":
      return "Could not reach Firebase. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled in Firebase Authentication.";
    default:
      return "Firebase sign-in failed. Check the account and try again.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    setError("");

    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken() }),
      });
      if (!res.ok) {
        if (!res.headers.get("content-type")?.includes("application/json")) {
          throw new Error(
            `Admin session endpoint returned HTTP ${res.status}. Check the server logs and Firebase Admin configuration.`
          );
        }

        const responseBody: unknown = await res.json();
        const message =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
            ? responseBody.error
            : "Could not create an admin session. Try again.";
        throw new Error(message);
      }
      router.replace("/dashboard");
    } catch (error: unknown) {
      setError(
        error instanceof FirebaseError
          ? getFirebaseErrorMessage(error.code)
          : error instanceof Error
            ? error.message
            : "Unable to complete sign in. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <main className="admin-auth-page mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="admin-page-title text-2xl font-bold">FAC Admin</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="admin-control rounded-lg p-3"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        className="admin-control rounded-lg p-3"
      />
      <button onClick={handleLogin} disabled={loading} className="admin-button admin-button--primary rounded-lg p-3">
        {loading ? "Signing in..." : "Sign in"}
      </button>
      {error && <p role="alert" className="admin-error">{error}</p>}
    </main>
  );
}