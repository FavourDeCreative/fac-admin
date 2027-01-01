"use client";

import { useState } from "react";
import Link from "next/link";
import type { ContentListItem } from "@/components/ContentList";

const PAGE_SIZE = 10;

export default function ContentListTable({
  title,
  emptyMessage,
  items,
  createHref,
  createLabel,
  deleteAction,
}: {
  title: string;
  emptyMessage: string;
  items: ContentListItem[];
  createHref?: string;
  createLabel?: string;
  deleteAction?: (id: string) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const matchesQuery = !normalizedQuery ||
      `${item.title} ${item.slug} ${item.description} ${item.meta ?? ""}`
        .toLowerCase()
        .includes(normalizedQuery);
    const matchesStatus =
      status === "all" ||
      (status === "published" && item.published === true) ||
      (status === "draft" && item.published === false);
    return matchesQuery && matchesStatus;
  });
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const firstResult = filteredItems.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const lastResult = Math.min(currentPage * PAGE_SIZE, filteredItems.length);

  return (
    <main className="admin-content-page mx-auto flex max-w-7xl flex-col gap-6 p-5 sm:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="admin-eyebrow mb-1 text-xs font-semibold uppercase tracking-[0.16em]">
            Content
          </p>
          <h1 className="admin-page-title text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <p className="admin-page-subtitle mt-1 text-sm">
            {items.length.toLocaleString()} {items.length === 1 ? "item" : "items"} in this collection
          </p>
        </div>
        {createHref && createLabel && (
          <Link
            href={createHref}
            className="admin-button admin-button--primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            {createLabel}
          </Link>
        )}
      </header>

      <section className="admin-panel overflow-hidden rounded-xl shadow-sm">
        <div className="admin-content-toolbar flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">Search {title.toLowerCase()}</span>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="admin-muted-icon pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            >
              <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search by title, slug, or description..."
              className="admin-control w-full rounded-lg py-2.5 pl-10 pr-3 text-sm outline-none"
            />
          </label>
          <label className="admin-filter-label flex items-center gap-2 text-sm">
            <span className="whitespace-nowrap">Status</span>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="admin-control min-w-36 rounded-lg px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </label>
        </div>

        {items.length === 0 ? (
          <p className="admin-empty-state p-8 text-center text-sm">{emptyMessage}</p>
        ) : filteredItems.length === 0 ? (
          <p className="admin-empty-state p-8 text-center text-sm">
            No content matches your search or filters.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="admin-table w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="admin-table-head text-[11px] font-semibold uppercase tracking-[0.08em]">
                    <th className="px-5 py-3.5">Content</th>
                    <th className="px-4 py-3.5">Slug</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-table-body">
                  {visibleItems.map((item) => (
                    <tr key={item.id} className="admin-table-row transition">
                      <td className="px-5 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          {item.coverUrl ? (
                            <img
                              src={item.coverUrl}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="admin-content-fallback grid h-11 w-11 shrink-0 place-items-center rounded-lg text-sm font-semibold">
                              {item.title.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="admin-table-title block truncate text-sm font-semibold">{item.title}</span>
                            {item.description && (
                              <span className="admin-table-description mt-0.5 block max-w-md truncate text-xs">
                                {item.description}
                              </span>
                            )}
                            {item.meta && (
                              <span className="admin-table-meta mt-0.5 block text-xs font-medium">{item.meta}</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="admin-table-slug px-4 py-3.5 text-xs">
                        <span className="block max-w-48 truncate">{item.slug ? `/${item.slug}` : "-"}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        {item.published === undefined ? (
                          <span className="admin-table-muted text-xs">-</span>
                        ) : (
                          <span className={`admin-status-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${item.published ? "admin-status-badge--published" : "admin-status-badge--draft"}`}>
                            <span className="admin-status-dot h-1.5 w-1.5 rounded-full" />
                            {item.published ? "Published" : "Draft"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {item.editHref && (
                            <Link
                              href={item.editHref}
                              className="admin-table-action admin-table-action--edit rounded-md px-3 py-1.5 text-xs font-semibold transition"
                            >
                              Edit
                            </Link>
                          )}
                          {deleteAction && (
                            <form action={deleteAction.bind(null, item.id)}>
                              <button
                                type="submit"
                                className="admin-table-action admin-table-action--delete rounded-md px-3 py-1.5 text-xs font-semibold transition"
                              >
                                Delete
                              </button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <footer className="admin-content-footer flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <p className="admin-table-description text-xs">
                Showing {firstResult} to {lastResult} of {filteredItems.length.toLocaleString()} items
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="admin-pager-button grid h-8 w-8 place-items-center rounded-md transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
                    <path d="m12 4-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="admin-pager-label min-w-8 text-center text-xs font-medium">
                  {currentPage} / {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                  disabled={currentPage === pageCount}
                  aria-label="Next page"
                  className="admin-pager-button grid h-8 w-8 place-items-center rounded-md transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
                    <path d="m8 4 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </footer>
          </>
        )}
      </section>
    </main>
  );
}
