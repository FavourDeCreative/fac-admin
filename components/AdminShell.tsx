"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import AdminHeader from "@/components/AdminHeader";
import Sidebar from "@/components/Sidebar";

export default function AdminShell({
  children,
  nickname,
  photoUrl,
}: {
  children: ReactNode;
  nickname: string;
  photoUrl: string;
}) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="admin-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <Sidebar
        expanded={sidebarExpanded}
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
      />
      <div className="admin-main">
        <AdminHeader
          nickname={nickname}
          photoUrl={photoUrl}
          sidebarExpanded={sidebarExpanded}
          mobileMenuOpen={mobileMenuOpen}
          onToggleSidebar={() => setSidebarExpanded((expanded) => !expanded)}
          onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
        />
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
