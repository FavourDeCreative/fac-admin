"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import RichTextEditor from "@/components/RichTextEditor";
import { uploadImage } from "@/lib/uploadImage";
import type { ImageUploadFolder } from "@/lib/uploadImage";
import type { ManagedCollection } from "@/app/(dashboard)/content-actions";

export type ManagedContentValues = {
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  bodyHtml: string;
  published: boolean;
  imageUrl: string;
  benefits?: string[];
  order?: number;
  vehicle?: string;
  completedAt?: string;
  serviceId?: string;
  featured?: boolean;
  galleryUrls?: string[];
};

function SaveButton({
  label,
  uploading,
}: {
  label: string;
  uploading: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || uploading}
      className="w-fit rounded border px-4 py-2 disabled:opacity-50"
    >
      {pending ? "Saving..." : uploading ? "Uploading image..." : label}
    </button>
  );
}

export default function ManagedContentForm({
  kind,
  action,
  submitLabel,
  initialValues,
  services = [],
}: {
  kind: ManagedCollection;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  initialValues?: ManagedContentValues;
  services?: { id: string; title: string }[];
}) {
  const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl ?? "");
  const [galleryUrls, setGalleryUrls] = useState(initialValues?.galleryUrls ?? []);
  const [imageChanged, setImageChanged] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [bodyUploading, setBodyUploading] = useState(false);
  const [error, setError] = useState("");
  const imageUploadFolder: ImageUploadFolder =
    kind === "categories" ? "services" : kind;

  async function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImageUploading(true);
    setError("");
    try {
      setImageUrl(await uploadImage(file, imageUploadFolder));
      setImageChanged(true);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setImageUploading(false);
    }
  }

  async function handleGallery(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    setImageUploading(true);
    setError("");
    try {
      const urls = await Promise.all(files.map((file) => uploadImage(file, "projects")));
      setGalleryUrls((current) => [...current, ...urls]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setImageUploading(false);
    }
  }

  return (
    <form action={action} className="admin-form-card flex flex-col gap-4 rounded-xl p-5 shadow-sm sm:p-6">
      <label className="flex flex-col gap-1">
        <span>Title</span>
        <input name="title" defaultValue={initialValues?.title} required className="rounded border p-3" />
      </label>

      <label className="flex flex-col gap-1">
        <span>Slug</span>
        <input name="slug" defaultValue={initialValues?.slug} placeholder="Generated from title if blank" className="rounded border p-3" />
      </label>

      {kind === "services" && (
        <label className="flex flex-col gap-1">
          <span>Short description</span>
          <textarea name="shortDescription" defaultValue={initialValues?.shortDescription} rows={3} className="rounded border p-3" />
        </label>
      )}
      {kind === "categories" && (
        <label className="flex flex-col gap-1">
          <span>Description</span>
          <textarea name="description" defaultValue={initialValues?.description} rows={4} className="rounded border p-3" />
        </label>
      )}

      {kind !== "categories" && (
        <>
          <div className="flex flex-col gap-2">
            <span>{kind === "services" ? "Service cover image" : "Project cover image"}</span>
            {imageUrl && <img src={imageUrl} alt="" className="max-h-60 w-fit rounded" />}
            <input type="file" accept="image/*" onChange={handleImage} />
            {imageUrl && (
              <button
                type="button"
                onClick={() => {
                  setImageUrl("");
                  setImageChanged(true);
                }}
                className="w-fit rounded border px-3 py-1"
              >
                Remove image
              </button>
            )}
            <input type="hidden" name="imageUrl" value={imageUrl} />
            <input type="hidden" name="imageChanged" value={String(imageChanged)} />
          </div>

          <div className="flex flex-col gap-1">
            <span>{kind === "services" ? "Service details" : "Project overview"}</span>
            <RichTextEditor
              initialHtml={initialValues?.bodyHtml ?? ""}
              onUploadStateChange={setBodyUploading}
              uploadFolder={imageUploadFolder}
            />
          </div>
        </>
      )}

      {kind === "services" && (
        <>
          <label className="flex flex-col gap-1">
            <span>Benefits (one per line)</span>
            <textarea name="benefits" defaultValue={initialValues?.benefits?.join("\n")} rows={4} className="rounded border p-3" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Display order</span>
            <input name="order" type="number" min="0" step="1" defaultValue={initialValues?.order ?? 999} className="rounded border p-3" />
          </label>
        </>
      )}

      {kind === "projects" && (
        <>
          <label className="flex flex-col gap-1">
            <span>Vehicle</span>
            <input name="vehicle" defaultValue={initialValues?.vehicle} className="rounded border p-3" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Completion date</span>
            <input name="completedAt" type="date" defaultValue={initialValues?.completedAt} className="rounded border p-3" />
          </label>
          <label className="flex flex-col gap-1">
            <span>Related service</span>
            <select name="serviceId" defaultValue={initialValues?.serviceId ?? ""} className="rounded border p-3">
              <option value="">None</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.title}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={initialValues?.featured} />
            Featured
          </label>
          <div className="flex flex-col gap-2">
            <span>Project gallery</span>
            <input type="file" accept="image/*" multiple onChange={handleGallery} />
            {galleryUrls.map((url) => (
              <div key={url} className="flex items-center gap-3">
                <img src={url} alt="" className="h-16 w-16 rounded object-cover" />
                <input type="hidden" name="galleryUrls" value={url} />
                <button
                  type="button"
                  onClick={() => setGalleryUrls((current) => current.filter((item) => item !== url))}
                  className="rounded border px-3 py-1"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <label className="flex items-center gap-2">
        <input type="checkbox" name="published" defaultChecked={initialValues?.published} />
        Published
      </label>

      {error && <p role="alert" className="admin-error">{error}</p>}
      <SaveButton label={submitLabel} uploading={imageUploading || bodyUploading} />
    </form>
  );
}
