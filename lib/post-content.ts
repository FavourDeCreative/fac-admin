import { randomUUID } from "node:crypto";

export type PostFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  published: boolean;
  coverUrl: string;
  seoDescription: string;
  featured: boolean;
  categoryIds: string[];
};

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(value: unknown, allowMailto = false): string {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    if (allowMailto && url.protocol === "mailto:") return url.href;
  } catch {
    return "";
  }
  return "";
}

function getImageUrl(value: unknown): string {
  if (!isRecord(value)) return "";
  const asset = isRecord(value.asset) ? value.asset : undefined;
  return safeUrl(asset?.url ?? value.url);
}

function renderSpan(span: unknown, markDefs: Map<string, string>): string {
  if (!isRecord(span)) return "";
  let html = escapeHtml(stringValue(span.text));
  if (!Array.isArray(span.marks)) return html;

  for (const mark of span.marks) {
    if (typeof mark !== "string") continue;
    const href = markDefs.get(mark);
    if (href) {
      html = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
    } else if (mark === "strong") {
      html = `<strong>${html}</strong>`;
    } else if (mark === "em") {
      html = `<em>${html}</em>`;
    } else if (mark === "underline") {
      html = `<u>${html}</u>`;
    } else if (mark === "strike-through") {
      html = `<s>${html}</s>`;
    } else if (mark === "code") {
      html = `<code>${html}</code>`;
    }
  }
  return html;
}

export function bodyToEditorHtml(body: unknown): string {
  if (typeof body === "string") {
    return body
      .split(/\r?\n\s*\r?\n/)
      .map(
        (paragraph) =>
          `<p>${escapeHtml(paragraph).replace(/\r?\n/g, "<br>")}</p>`,
      )
      .join("");
  }
  if (!Array.isArray(body)) return "";

  return body
    .map((block) => {
      if (!isRecord(block)) return "";
      if (block._type === "image") {
        const src = getImageUrl(block);
        if (!src) return "";
        return `<p><img src="${escapeHtml(src)}" alt="${escapeHtml(stringValue(block.alt))}"></p>`;
      }
      if (block._type !== "block" || !Array.isArray(block.children)) return "";

      const markDefs = new Map<string, string>();
      if (Array.isArray(block.markDefs)) {
        for (const definition of block.markDefs) {
          if (!isRecord(definition) || definition._type !== "link") continue;
          const href = safeUrl(definition.href, true);
          if (href && typeof definition._key === "string") {
            markDefs.set(definition._key, href);
          }
        }
      }

      const content = block.children
        .map((span) => renderSpan(span, markDefs))
        .join("");
      const style = stringValue(block.style);
      if (
        style === "h1" ||
        style === "h2" ||
        style === "h3" ||
        style === "h4"
      ) {
        return `<${style}>${content}</${style}>`;
      }
      if (style === "blockquote") return `<blockquote>${content}</blockquote>`;
      if (block.listItem === "bullet") return `<ul><li>${content}</li></ul>`;
      if (block.listItem === "number") return `<ol><li>${content}</li></ol>`;
      return `<p>${content}</p>`;
    })
    .join("");
}

function normalizeImage(value: RecordValue) {
  const url = getImageUrl(value);
  if (!url.startsWith("https://"))
    throw new Error("Post images must use a valid HTTPS URL.");
  return {
    _type: "image",
    _key: randomUUID(),
    asset: { url },
    alt: stringValue(value.alt),
  };
}

function normalizeTextBlock(value: RecordValue) {
  if (!Array.isArray(value.children)) {
    throw new Error("Post content contains an invalid text block.");
  }

  const markKeyMap = new Map<string, string>();
  const markDefs: RecordValue[] = [];
  if (Array.isArray(value.markDefs)) {
    for (const definition of value.markDefs) {
      if (!isRecord(definition) || definition._type !== "link") continue;
      const href = safeUrl(definition.href, true);
      if (!href || typeof definition._key !== "string") continue;
      const key = randomUUID();
      markKeyMap.set(definition._key, key);
      markDefs.push({ _type: "link", _key: key, href });
    }
  }

  const allowedMarks = new Set([
    "strong",
    "em",
    "underline",
    "strike-through",
    "code",
  ]);
  const children = value.children.map((child) => {
    if (
      !isRecord(child) ||
      child._type !== "span" ||
      typeof child.text !== "string"
    ) {
      throw new Error("Post content contains an invalid text span.");
    }
    const marks = Array.isArray(child.marks)
      ? child.marks.flatMap((mark) => {
          if (typeof mark !== "string") return [];
          if (allowedMarks.has(mark)) return [mark];
          const key = markKeyMap.get(mark);
          return key ? [key] : [];
        })
      : [];
    return { _type: "span", _key: randomUUID(), text: child.text, marks };
  });

  const style = ["normal", "h1", "h2", "h3", "h4", "blockquote"].includes(
    stringValue(value.style),
  )
    ? stringValue(value.style)
    : "normal";
  const listItem =
    value.listItem === "bullet" || value.listItem === "number"
      ? value.listItem
      : undefined;
  const level =
    typeof value.level === "number" && Number.isInteger(value.level)
      ? Math.min(Math.max(value.level, 1), 5)
      : 1;

  return {
    _type: "block",
    _key: randomUUID(),
    style,
    ...(listItem ? { listItem, level } : {}),
    markDefs,
    children,
  };
}

export function parsePostBody(value: FormDataEntryValue | null): RecordValue[] {
  if (typeof value !== "string") throw new Error("Post content is missing.");

  let content: unknown;
  try {
    content = JSON.parse(value);
  } catch {
    throw new Error(
      "Post content could not be read. Please review it and try again.",
    );
  }
  if (!Array.isArray(content))
    throw new Error("Post content must be a list of blocks.");

  return content.map((block) => {
    if (!isRecord(block))
      throw new Error("Post content contains an invalid block.");
    if (block._type === "image") return normalizeImage(block);
    if (block._type === "block") return normalizeTextBlock(block);
    throw new Error("Post content contains an unsupported block.");
  });
}

export function toPostFormValues(
  data: Record<string, unknown>,
): PostFormValues {
  return {
    title: stringValue(data.title) || stringValue(data.name),
    slug: stringValue(data.slug),
    excerpt: stringValue(data.excerpt) || stringValue(data.description),
    bodyHtml: bodyToEditorHtml(data.body),
    published: data.published === true,
        coverUrl: getImageUrl(data.coverImage),
    seoDescription: stringValue(data.seoDescription),
    featured: data.featured === true,
    categoryIds: Array.isArray(data.categoryIds) ? data.categoryIds.map(String) : [],
  };
}
