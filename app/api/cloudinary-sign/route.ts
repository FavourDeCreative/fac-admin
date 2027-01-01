import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";

export async function POST(request: Request) {
  await requireAdmin();

  const body: unknown = await request.json();
  const folderKey =
    body && typeof body === "object" && "folder" in body ? body.folder : "products";
  if (
    folderKey !== "products" &&
    folderKey !== "posts" &&
    folderKey !== "services" &&
    folderKey !== "projects" &&
    folderKey !== "settings" &&
    folderKey !== "admin"
  ) {
    return NextResponse.json({ error: "Unsupported upload folder." }, { status: 400 });
  }

  const folder = `fac/${folderKey}`;
  const timestamp = Math.round(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`)
    .digest("hex");

  return NextResponse.json({
    folder,
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}