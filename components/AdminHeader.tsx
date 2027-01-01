"use client";

import Link from "next/link";

export default function AdminHeader({
  nickname = "Admin",
  photoUrl = "",
  sidebarExpanded,
  mobileMenuOpen,
  onToggleSidebar,
  onToggleMobileMenu,
}: {
  nickname?: string;
  photoUrl?: string;
  sidebarExpanded: boolean;
  mobileMenuOpen: boolean;
  onToggleSidebar: () => void;
  onToggleMobileMenu: () => void;
}) {
  const initials = nickname.trim().slice(0, 1).toUpperCase() || "A";

  return (
    <header className="admin-header">
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-expanded={sidebarExpanded}
        aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
        className="admin-header-toggle admin-header-toggle--desktop"
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onToggleMobileMenu}
        aria-expanded={mobileMenuOpen}
        aria-controls="admin-navigation"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        className="admin-header-toggle admin-header-toggle--mobile"
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          {mobileMenuOpen ? (
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          ) : (
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </svg>
      </button>
      <div className="admin-header-breadcrumb">
        <span className="admin-header-breadcrumb__name">FAC Admin</span>
        <span className="admin-header-breadcrumb__divider">/</span>
        <span>Content management</span>
      </div>
      <Link
        href="/settings"
        aria-label="Open admin profile and settings"
        className="admin-header-profile"
      >
        {photoUrl ? (
          <img src={photoUrl} alt="" className="admin-header-profile__image" />
        ) : (
          <span className="admin-header-profile__initials">{initials}</span>
        )}
        <span className="admin-header-profile__copy">
          <span className="admin-header-profile__name">{nickname}</span>
          <span className="admin-header-profile__role">Super Admin</span>
        </span>
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="admin-header-profile__chevron">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </header>
  );
}
