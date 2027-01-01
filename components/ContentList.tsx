import ContentListTable from "@/components/ContentListTable";

export type ContentListItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverUrl: string;
  published?: boolean;
  editHref?: string;
  meta?: string;
};

function getText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "current" in value) {
    return getText(value.current);
  }
  return "";
}

function getCoverUrl(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    if ("url" in value) return getText(value.url);
    if ("asset" in value) return getCoverUrl(value.asset);
  }
  return "";
}

export function toContentListItem(
  id: string,
  data: Record<string, unknown>,
): ContentListItem {
  const firstText = (...values: unknown[]) =>
    values.map(getText).find(Boolean) ?? "";

  return {
    id,
    title: firstText(data.title, data.name, data.heading, data.label) || "Untitled",
    slug: getText(data.slug),
    description: firstText(
      data.excerpt,
      data.shortDescription,
      data.description,
      data.summary,
    ),
    coverUrl: getCoverUrl(data.coverImage) || getCoverUrl(data.image),
    published: typeof data.published === "boolean" ? data.published : undefined,
  };
}

export default function ContentList(props: {
  title: string;
  emptyMessage: string;
  items: ContentListItem[];
  createHref?: string;
  createLabel?: string;
  deleteAction?: (id: string) => Promise<void>;
}) {
  return <ContentListTable {...props} />;
}
