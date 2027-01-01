"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export async function saveAdminProfile(formData: FormData) {
  const user = await requireAdmin();
  const nickname = String(formData.get("nickname") ?? "").trim();
  const photoUrl = String(formData.get("photoUrl") ?? "").trim();

  if (!nickname || nickname.length > 40) {
    throw new Error("Enter a nickname no longer than 40 characters.");
  }
  if (photoUrl) {
    try {
      if (new URL(photoUrl).protocol !== "https:") throw new Error();
    } catch {
      throw new Error("Profile photos must use a valid HTTPS URL.");
    }
  }

  await adminDb.collection("adminProfiles").doc(user.uid).set(
    {
      nickname,
      photoUrl,
      updatedAt: new Date(),
    },
    { merge: true },
  );

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  redirect("/settings?profileSaved=1");
}
