import Link from "next/link";

export type ContentListItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverUrl: string;
  published?: boolean;
  editHref?: string;
};

function getText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "current" in value) {
    return getText(value.current);
  }
  return "";
}

function getCoverUrl(value: unknown): string {
  if (value && typeof value === "object" && "url" in value) {
    return getText(value.url);
  }
  return "";
}

export function toContentListItem(
  id: string,
  data: Record<string, unknown>
): ContentListItem {
  const firstText = (...values: unknown[]) =>
    values.map(getText).find(Boolean) ?? "";

  return {
    id,
    title: firstText(data.title, data.name, data.heading, data.label) || "Untitled",
    slug: getText(data.slug),
    description: firstText(data.excerpt, data.description, data.summary),
    coverUrl: getCoverUrl(data.coverImage),
    published: typeof data.published === "boolean" ? data.published : undefined,
  };
}

export default function ContentList({
  title,
  emptyMessage,
  items,
  createHref,
  createLabel,
}: {
  title: string;
  emptyMessage: string;
  items: ContentListItem[];
  createHref?: string;
  createLabel?: string;
}) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p>{items.length} {items.length === 1 ? "item" : "items"}</p>
        </div>
        {createHref && createLabel && (
          <Link href={createHref} className="w-fit rounded border px-4 py-2">
            {createLabel}
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <p className="rounded border p-4">{emptyMessage}</p>
      ) : (
        <div className="flex flex-col gap-6">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded border">
              {item.coverUrl && (
                <img src={item.coverUrl} alt={item.title} className="aspect-video w-full object-cover" />
              )}

              <div className="flex flex-col gap-2 p-4">
                <h2 className="text-xl font-bold">{item.title}</h2>
                {item.slug && <p className="text-sm opacity-70">/{item.slug}</p>}
                {item.description && <p>{item.description}</p>}

                <div className="flex items-center justify-between gap-3">
                  {item.published !== undefined && (
                    <span className="rounded border px-2 py-1 text-sm">
                      {item.published ? "Published" : "Draft"}
                    </span>
                  )}
                  {item.editHref && (
                    <Link href={item.editHref} className="ml-auto rounded border px-3 py-1">
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}