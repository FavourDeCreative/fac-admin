export type ImageUploadFolder =
  | "products"
  | "posts"
  | "services"
  | "projects"
  | "settings"
  | "admin";

export async function uploadImage(
  file: File,
  folder: ImageUploadFolder = "products"
): Promise<string> {
  const signRes = await fetch("/api/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  if (!signRes.ok) throw new Error("Not allowed to upload");

  const { folder: signedFolder, timestamp, signature, apiKey, cloudName } = await signRes.json();

  const form = new FormData();
  form.append("file", file);
  form.append("folder", signedFolder);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  form.append("api_key", apiKey);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "Upload failed");

  return data.secure_url;
}