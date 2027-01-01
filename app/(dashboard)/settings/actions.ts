"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

const SETTING_FIELDS = [
  "siteName",
  "tagline",
  "heroTitle",
  "heroDescription",
  "phone",
  "address",
  "bookingUrl",
  "shopUrl",
  "instagramUrl",
  "facebookUrl",
  "tiktokUrl",
  "seoDescription",
] as const;

function readLink(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.href;
  } catch {
    throw new Error(`${key} must be an HTTPS URL or a site-relative path.`);
  }
  throw new Error(`${key} must be an HTTPS URL or a site-relative path.`);
}

export async function saveSiteSettings(formData: FormData) {
  await requireAdmin();

  const settings: Record<string, string | Date> = {};
  for (const field of SETTING_FIELDS) {
    settings[field] = String(formData.get(field) ?? "").trim();
  }

  const heroImageUrl = String(formData.get("heroImageUrl") ?? "").trim();
  if (heroImageUrl && !heroImageUrl.startsWith("https://")) {
    throw new Error("The homepage image must use a valid HTTPS URL.");
  }

  settings.bookingUrl = readLink(formData, "bookingUrl");
  settings.shopUrl = readLink(formData, "shopUrl");
  settings.instagramUrl = readLink(formData, "instagramUrl");
  settings.facebookUrl = readLink(formData, "facebookUrl");
  settings.tiktokUrl = readLink(formData, "tiktokUrl");

  await adminDb.collection("settings").doc("site").set(
    {
      ...settings,
      heroImageUrl,
      updatedAt: new Date(),
    },
    { merge: true },
  );

  revalidatePath("/settings");
  revalidatePath("/");
  redirect("/settings?saved=1");
}
