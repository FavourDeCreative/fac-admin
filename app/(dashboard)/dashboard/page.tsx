import Link from "next/link";
import AdminIcon from "@/components/AdminIcon";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function DashboardPage() {
  await requireAdmin();

  const sections = [
    { label: "Products", href: "/products", collection: "products", description: "Store inventory", icon: "products" },
    { label: "Services", href: "/services", collection: "services", description: "Services on your website", icon: "services" },
    { label: "Projects", href: "/projects", collection: "projects", description: "Completed work", icon: "projects" },
    { label: "Blog Posts", href: "/posts", collection: "posts", description: "Articles and updates", icon: "posts" },
    { label: "Categories", href: "/categories", collection: "categories", description: "Content groupings", icon: "categories" },
  ] as const;

  const cards = await Promise.all(
    sections.map(async (section) => {
      const result = await adminDb.collection(section.collection).count().get();
      return { ...section, total: result.data().count };
    })
  );

  return (
    <main className="admin-page mx-auto flex max-w-7xl flex-col gap-7 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="admin-eyebrow mb-1 text-xs font-semibold uppercase tracking-[0.16em]">Overview</p>
          <h1 className="admin-page-title text-2xl font-bold tracking-tight sm:text-3xl">Welcome back, Admin</h1>
          <p className="admin-page-subtitle mt-2 text-sm">Manage your FAC website content and publishing status.</p>
        </div>
        <Link
          href="/products/new"
          className="admin-button admin-button--primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition"
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          Add product
        </Link>
      </div>

      <section aria-label="Content totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="admin-stat-card group rounded-xl p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="admin-stat-card__label text-sm font-medium">{card.label}</p>
              <span className="admin-icon-tile grid h-9 w-9 place-items-center rounded-lg">
                <AdminIcon name={card.icon} className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="admin-stat-card__count mt-4 text-3xl font-bold tracking-tight">{card.total.toLocaleString()}</p>
            <div className="admin-stat-card__meta mt-3 flex items-center justify-between text-xs">
              <span>{card.description}</span>
              <span className="admin-link-label font-medium group-hover:translate-x-0.5">Manage</span>
            </div>
          </Link>
        ))}
      </section>

      <section className="admin-panel rounded-xl p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="admin-panel-title text-base font-semibold">Content management</h2>
          <p className="admin-page-subtitle mt-1 text-sm">Choose a section to create, edit, or publish website content.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="admin-shortcut flex items-center justify-between rounded-lg p-4 transition"
            >
              <span className="flex items-center gap-3">
                <span className="admin-shortcut__icon grid h-9 w-9 shrink-0 place-items-center rounded-lg">
                  <AdminIcon name={card.icon} className="h-[18px] w-[18px]" />
                </span>
                <span>
                  <span className="admin-shortcut__title block text-sm font-semibold">{card.label}</span>
                  <span className="admin-page-subtitle mt-1 block text-xs">{card.description}</span>
                </span>
              </span>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="admin-muted-icon h-4 w-4">
                <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}