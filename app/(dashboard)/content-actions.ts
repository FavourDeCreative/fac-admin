"use server";

import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { parsePostBody } from "@/lib/post-content";
import { requireAdmin } from "@/lib/session";

export type ManagedCollection = "services" | "projects" | "categories";

function collectionFor(kind: ManagedCollection) {
  if (!["services", "projects", "categories"].includes(kind)) {
    throw new Error("Unsupported content type.");
  }
  return kind;
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readFields(kind: ManagedCollection, formData: FormData) {
  const title = text(formData, "title");
  const slug = slugify(text(formData, "slug") || title);
  const imageUrl = text(formData, "imageUrl");
  const galleryUrls = formData.getAll("galleryUrls").map(String).filter(Boolean);

  if (!title) throw new Error("A title is required.");
  if (!slug) throw new Error("A valid slug is required.");
  if ([imageUrl, ...galleryUrls].some((url) => url && !isHttpsUrl(url))) {
    throw new Error("Images must use a valid HTTPS URL.");
  }

  const fields: Record<string, unknown> = {
    title,
    slug,
    published: formData.get("published") === "on",
  };

  if (kind === "categories") {
    fields.description = text(formData, "description");
  } else if (kind === "services") {
    fields.shortDescription = text(formData, "shortDescription");
    fields.benefits = text(formData, "benefits")
      .split(/\r?\n/)
      .map((benefit) => benefit.trim())
      .filter(Boolean);
    const order = Number(formData.get("order"));
    if (!Number.isInteger(order) || order < 0) throw new Error("Display order must be a non-negative whole number.");
    fields.order = order;
  } else {
    fields.vehicle = text(formData, "vehicle");
    fields.completedAt = text(formData, "completedAt");
    fields.gallery = galleryUrls.map((url) => ({
      _type: "image",
      url,
      asset: { url },
    }));
    fields.featured = formData.get("featured") === "on";
    const serviceId = text(formData, "serviceId");
    if (serviceId) fields.serviceId = serviceId;
  }

  return { slug, fields, imageUrl };
}

async function ensureUniqueSlug(
  collection: ManagedCollection,
  slug: string,
  exceptId?: string,
) {
  const matching = await adminDb.collection(collection).where("slug", "==", slug).get();
  if (matching.docs.some((doc) => doc.id !== exceptId)) {
    const label = collection === "categories" ? "category" : collection.slice(0, -1);
    throw new Error(`A ${label} with this slug already exists.`);
  }
}

async function ensureRelatedService(kind: ManagedCollection, fields: Record<string, unknown>) {
  if (kind !== "projects" || typeof fields.serviceId !== "string") return;
  const service = await adminDb.collection("services").doc(fields.serviceId).get();
  if (!service.exists) throw new Error("The selected service no longer exists.");
}

function finish(kind: ManagedCollection) {
  revalidatePath(`/${kind}`);
  revalidatePath("/");
  redirect(`/${kind}`);
}

export async function createManagedContent(
  kind: ManagedCollection,
  formData: FormData,
) {
  await requireAdmin();
  const collection = collectionFor(kind);
  const { slug, fields, imageUrl } = readFields(kind, formData);
  await ensureUniqueSlug(collection, slug);
  await ensureRelatedService(kind, fields);
  if (fields.published && kind !== "categories" && !imageUrl) {
    throw new Error("Upload a cover image before publishing this item.");
  }

  if (kind !== "categories") {
    fields.description = parsePostBody(formData.get("bodyJson"));
  }

  const now = new Date();
  await adminDb.collection(collection).add({
    ...fields,
    ...(kind !== "categories" && imageUrl
      ? { coverImage: { _type: "image", url: imageUrl, asset: { url: imageUrl } } }
      : {}),
    createdAt: now,
    updatedAt: now,
    ...(fields.published ? { publishedAt: now } : {}),
  });
  finish(kind);
}

export async function updateManagedContent(
  kind: ManagedCollection,
  id: string,
  formData: FormData,
) {
  await requireAdmin();
  const collection = collectionFor(kind);
  if (!id || id.includes("/")) throw new Error("Invalid content ID.");

  const ref = adminDb.collection(collection).doc(id);
  const snapshot = await ref.get();
  const existing = snapshot.data();
  if (!existing) throw new Error("Content not found.");

  const { slug, fields, imageUrl } = readFields(kind, formData);
  await ensureUniqueSlug(collection, slug, id);
  await ensureRelatedService(kind, fields);
  if (fields.published && kind !== "categories" && !imageUrl) {
    throw new Error("Upload a cover image before publishing this item.");
  }

  const update: Record<string, unknown> = {
    ...fields,
    updatedAt: new Date(),
    ...(!fields.published && existing.publishedAt
      ? { publishedAt: FieldValue.delete() }
      : {}),
    ...(fields.published && !existing.publishedAt
      ? { publishedAt: new Date() }
      : {}),
  };

  if (kind !== "categories" && formData.get("bodyChanged") === "true") {
    update.description = parsePostBody(formData.get("bodyJson"));
  }
  if (kind === "projects" && !fields.serviceId && existing.serviceId) {
    update.serviceId = FieldValue.delete();
  }

  if (kind !== "categories" && formData.get("imageChanged") === "true") {
    update.coverImage = imageUrl
      ? { _type: "image", url: imageUrl, asset: { url: imageUrl } }
      : FieldValue.delete();
  }

  await ref.update(update);
  finish(kind);
}

export async function deleteManagedContent(
  kind: ManagedCollection,
  id: string,
) {
  await requireAdmin();
  const collection = collectionFor(kind);
  if (!id || id.includes("/")) throw new Error("Invalid content ID.");
  const ref = adminDb.collection(collection).doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new Error("Content not found.");

  await ref.delete();
  revalidatePath(`/${kind}`);
  revalidatePath("/");
}
