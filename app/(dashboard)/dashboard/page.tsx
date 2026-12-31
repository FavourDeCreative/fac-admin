import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireAdmin();

  const sections = [
    { label: "Products", href: "/products", collection: "products" },
    { label: "Services", href: "/services", collection: "services" },
        { label: "Projects", href: "/projects", collection: "projects" },
    { label: "Blog Posts", href: "/posts", collection: "posts" },
    { label: "Categories", href: "/categories", collection: "categories" },
  ];

  const cards = await Promise.all(
    sections.map(async (section) => {
      const result = await adminDb.collection(section.collection).count().get();
      return { ...section, total: result.data().count };
    })
  );

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p>Signed in as {user.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="rounded border p-5 transition-colors hover:bg-black/5">
            <p>{card.label}</p>
            <p className="text-3xl font-bold">{card.total}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}