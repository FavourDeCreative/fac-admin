import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const DRY_RUN = process.argv.includes("--dry");
const EXPORT_DIR = path.join(homedir(), "sanity-export");
const COLLECTIONS = {
  post: "posts",
  service: "services",
  project: "projects",
  category: "categories",
  author: "authors",
};

initializeApp({
  credential: cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});
const db = getFirestore();
const uploaded = new Map();

async function uploadImage(asset) {
  const file = asset.replace("image@file://./", "");
  if (uploaded.has(file)) return uploaded.get(file);

  const buffer = await readFile(path.join(EXPORT_DIR, file));
  if (DRY_RUN) return file;

  const params = {
    overwrite: "true",
    public_id: `fac/migrated/${path.parse(file).name}`,
    timestamp: String(Math.round(Date.now() / 1000)),
  };
  const toSign = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");

  const form = new FormData();
  Object.entries(params).forEach(([k, v]) => form.append(k, v));
  form.append("api_key", process.env.CLOUDINARY_API_KEY);
  form.append("signature", createHash("sha1").update(toSign + process.env.CLOUDINARY_API_SECRET).digest("hex"));
  form.append("file", new Blob([buffer]), path.basename(file));

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(`${file}: ${data.error?.message}`);

  uploaded.set(file, data.secure_url);
  return data.secure_url;
}

async function convertImages(value) {
  if (Array.isArray(value)) {
    const items = [];
    for (const item of value) items.push(await convertImages(item));
    return items;
  }
  if (!value || typeof value !== "object") return value;

  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === "_sanityAsset") result.url = await uploadImage(item);
    else result[key] = await convertImages(item);
  }
  return result;
}

async function convert(doc) {
  const { _id, _type, _rev, _createdAt, _updatedAt, slug, author, categories, service, ...rest } = doc;
  const data = await convertImages(rest);

  if (slug) data.slug = slug.current;
  if (author) data.authorId = author._ref;
  if (categories) data.categoryIds = categories.map((c) => c._ref);
  if (service) data.serviceId = service._ref;
  if (data.publishedAt) data.publishedAt = new Date(data.publishedAt);

  data.createdAt = new Date(_createdAt);
  data.updatedAt = new Date(_updatedAt);
  return data;
}

const lines = (await readFile(path.join(EXPORT_DIR, "data.ndjson"), "utf8")).trim().split("\n");
const docs = new Map();

for (const line of lines) {
  const doc = JSON.parse(line);
  if (!COLLECTIONS[doc._type]) continue;

  const isDraft = doc._id.startsWith("drafts.");
  const id = doc._id.replace(/^drafts\./, "");
  const entry = docs.get(id) ?? {};
  entry[isDraft ? "draft" : "live"] = doc;
  docs.set(id, entry);
}

for (const [id, { live, draft }] of docs) {
  const source = live ?? draft;
  const data = await convert(source);
  data.published = Boolean(live);
  if (live && draft) data.pendingDraft = await convert(draft);

  if (!DRY_RUN) await db.collection(COLLECTIONS[source._type]).doc(id).set(data);
  console.log(`${source._type.padEnd(9)} ${data.published ? "published" : "draft    "}  ${data.slug ?? id}`);
}

console.log(`\n${DRY_RUN ? "Dry run" : "Migrated"}: ${docs.size} documents`);
