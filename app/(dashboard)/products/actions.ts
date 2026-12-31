"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));

  if (!name || !(price >= 0) || !(stock >= 0)) {
    throw new Error("Invalid product details");
  }

  await adminDb.collection("products").add({
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    price,
    stock,
    category: String(formData.get("category") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    images: formData.getAll("images").map(String),
    published: formData.get("published") === "on",
    createdAt: new Date(),
  });

  revalidatePath("/products");
  redirect("/products");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await adminDb.collection("products").doc(id).delete();
  revalidatePath("/products");
}