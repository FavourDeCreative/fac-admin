"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import { parsePostBody } from "@/lib/post-content";

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readPostFields(formData: FormData) {
  const title = text(formData, "title");
  const slug = slugify(text(formData, "slug") || title);
  const coverUrl = text(formData, "coverUrl");

  if (!title) throw new Error("A post title is required.");
  if (!slug) throw new Error("A valid slug is required.");
  if (coverUrl && !coverUrl.startsWith("https://")) throw new Error("Invalid cover image.");

  return {
    coverUrl,
    fields: {
      title,
      slug,
      excerpt: text(formData, "excerpt"),
      seoDescription: text(formData, "seoDescription"),
      categoryIds: formData.getAll("categoryIds").map(String),
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
    },
  };
}

async function ensureUniqueSlug(slug: string, exceptId?: string) {
  const duplicate = await adminDb.collection("posts").where("slug", "==", slug).get();
  if (duplicate.docs.some((doc) => doc.id !== exceptId)) {
    throw new Error("A post with this slug already exists.");
  }
}

function done() {
  revalidatePath("/posts");
  revalidatePath("/");
  redirect("/posts");
}

export async function createPost(formData: FormData) {
  await requireAdmin();
  const { fields, coverUrl } = readPostFields(formData);
  await ensureUniqueSlug(fields.slug);

  const authors = await adminDb.collection("authors").limit(1).get();
  const now = new Date();

  await adminDb.collection("posts").add({
    ...fields,
    body: parsePostBody(formData.get("bodyJson")),
    createdAt: now,
    updatedAt: now,
    ...(coverUrl ? { coverImage: { _type: "image", url: coverUrl } } : {}),
    ...(authors.empty ? {} : { authorId: authors.docs[0].id }),
    ...(fields.published ? { publishedAt: now } : {}),
  });

  done();
}

export async function updatePost(id: string, formData: FormData) {
  await requireAdmin();
  if (!id || id.includes("/")) throw new Error("Invalid post ID.");

  const postRef = adminDb.collection("posts").doc(id);
  const snapshot = await postRef.get();
  if (!snapshot.exists) throw new Error("Post not found.");
  const existing = snapshot.data()!;

  const { fields, coverUrl } = readPostFields(formData);
  await ensureUniqueSlug(fields.slug, id);

  const update: Record<string, unknown> = { ...fields, updatedAt: new Date() };

  if (formData.get("bodyChanged") === "true") {
    update.body = parsePostBody(formData.get("bodyJson"));
  }
  if (formData.get("coverChanged") === "true") {
    update.coverImage = coverUrl ? { _type: "image", url: coverUrl } : FieldValue.delete();
  }
  if (fields.published && !existing.publishedAt) {
    update.publishedAt = new Date();
  }

  await postRef.update(update);
  done();
}

export async function deletePost(id: string) {
  await requireAdmin();
  if (!id || id.includes("/")) throw new Error("Invalid post ID.");

  const postRef = adminDb.collection("posts").doc(id);
  const snapshot = await postRef.get();
  if (!snapshot.exists) throw new Error("Post not found.");

  await postRef.delete();
  revalidatePath("/posts");
  revalidatePath("/");
}