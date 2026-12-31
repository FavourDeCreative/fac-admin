"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/app/(dashboard)/LogoutButton";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/products", label: "Products" },
  { href: "/services", label: "Services" },
    { href: "/projects", label: "Projects" },
  { href: "/posts", label: "Blog Posts" },
  { href: "/categories", label: "Categories" },
  { href: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <aside className="border-b md:min-h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between p-4">
        <p className="text-xl font-bold">FAC Admin</p>
        <button onClick={() => setOpen(!open)} className="rounded border px-3 py-1 md:hidden">
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav className={`${open ? "flex" : "hidden"} flex-col gap-1 p-4 pt-0 md:flex`}>
        {links.map(({ href, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`rounded px-3 py-2 ${active ? "border font-bold" : ""}`}
            >
              {label}
            </Link>
          );
        })}

        <div className="mt-4 px-3">
          <LogoutButton />
        </div>
      </nav>
    </aside>
  );
}