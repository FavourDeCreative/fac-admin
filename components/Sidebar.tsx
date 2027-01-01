"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/app/(dashboard)/LogoutButton";
import AdminIcon from "@/components/AdminIcon";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/products", label: "Products", icon: "products" },
  { href: "/services", label: "Services", icon: "services" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/posts", label: "Blog Posts", icon: "posts" },
  { href: "/categories", label: "Categories", icon: "categories" },
  { href: "/settings", label: "Settings", icon: "settings" },
] as const;

export default function Sidebar({
  expanded,
  mobileOpen,
  onNavigate,
}: {
  expanded: boolean;
  mobileOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      className={`admin-sidebar ${expanded ? "admin-sidebar--expanded" : "admin-sidebar--collapsed"} ${
        mobileOpen ? "admin-sidebar--mobile-open" : ""
      }`}
    >
      <div className="admin-sidebar-brand">
        <Link href="/dashboard" className="admin-sidebar-brand__link" onClick={onNavigate}>
          <span className="admin-sidebar-brand__logo">F</span>
          <span className="admin-sidebar-brand__copy">
            <span className="admin-sidebar-brand__title">FAC Admin</span>
            <span className="admin-sidebar-brand__subtitle">Content workspace</span>
          </span>
        </Link>
      </div>

      <nav id="admin-navigation" className="admin-sidebar-nav" aria-label="Admin sections">
        <p className="admin-sidebar-section">Workspace</p>
        {links.map(({ href, label, icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              title={!expanded ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={`admin-nav-link ${active ? "admin-nav-link--active" : ""}`}
            >
              <AdminIcon name={icon} className="admin-nav-icon" />
              <span className="admin-nav-label">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-sidebar-footer">
        <LogoutButton className="admin-logout-button" />
      </div>
    </aside>
  );
}
