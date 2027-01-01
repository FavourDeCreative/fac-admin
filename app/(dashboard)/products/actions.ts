"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

function readProductFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") || name)
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const priceValue = formData.get("price");
  const stockValue = formData.get("stock");
  const price = Number(priceValue);
  const stock = Number(stockValue);
  const images = formData.getAll("images").map(String);
  const publishStatus = formData.get("publishStatus");

  if (
    !name ||
    typeof priceValue !== "string" ||
    !priceValue.trim() ||
    !Number.isFinite(price) ||
    price < 0 ||
    typeof stockValue !== "string" ||
    !stockValue.trim() ||
    !Number.isInteger(stock) ||
    stock < 0
  ) {
    throw new Error("Enter a product name, a valid price, and a non-negative whole stock quantity.");
  }
  if (publishStatus !== "published" && publishStatus !== "draft") {
    throw new Error("Choose whether to publish this product or save it as a draft.");
  }
  if (images.some((url) => !url.startsWith("https://"))) {
    throw new Error("Product images must use valid HTTPS URLs.");
  }

  return {
    name,
    slug,
    price,
    stock,
    category: String(formData.get("category") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    images,
    published: publishStatus === "published",
  };
}

async function ensureUniqueSlug(slug: string, exceptId?: string) {
  const matching = await adminDb.collection("products").where("slug", "==", slug).get();
  if (matching.docs.some((doc) => doc.id !== exceptId)) {
    throw new Error("A product with this name already exists.");
  }
}

function finish() {
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/products");
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const fields = readProductFields(formData);
  if (!fields.slug) throw new Error("Product name must contain letters or numbers.");
  await ensureUniqueSlug(fields.slug);

  const now = new Date();
  await adminDb.collection("products").add({
    ...fields,
    createdAt: now,
    updatedAt: now,
    ...(fields.published ? { publishedAt: now } : {}),
  });
  finish();
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();
  if (!id || id.includes("/")) throw new Error("Invalid product ID.");

  const productRef = adminDb.collection("products").doc(id);
  const snapshot = await productRef.get();
  if (!snapshot.exists) throw new Error("Product not found.");

  const fields = readProductFields(formData);
  if (!fields.slug) throw new Error("Product name must contain letters or numbers.");
  await ensureUniqueSlug(fields.slug, id);

  await productRef.update({
    ...fields,
    updatedAt: new Date(),
    ...(fields.published && !snapshot.data()?.publishedAt ? { publishedAt: new Date() } : {}),
    ...(!fields.published && snapshot.data()?.publishedAt ? { publishedAt: FieldValue.delete() } : {}),
  });
  finish();
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  if (!id || id.includes("/")) throw new Error("Invalid product ID.");
  await adminDb.collection("products").doc(id).delete();
  revalidatePath("/products");
  revalidatePath("/");
}