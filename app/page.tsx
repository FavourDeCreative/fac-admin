import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Welcome Admin</h1>
      <p>Sign in to manage the FAC website.</p>
      <Link href="/login" className="rounded border px-5 py-3 font-medium transition-colors hover:bg-black/5">
        Admin Login
      </Link>
    </main>
  );
}
