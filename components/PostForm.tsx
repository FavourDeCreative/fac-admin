"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { PostFormValues } from "@/lib/post-content";
import RichTextEditor from "@/components/RichTextEditor";
import { uploadImage } from "@/lib/uploadImage";

export type CategoryOption = { id: string; title: string };

function SaveButton({ label, uploading }: { label: string; uploading: boolean }) {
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

export default function PostForm({
  action,
  submitLabel,
  categories,
  initialValues,
}: {
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  categories: CategoryOption[];
  initialValues?: PostFormValues;
}) {
  const [bodyUploading, setBodyUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverUrl, setCoverUrl] = useState(initialValues?.coverUrl ?? "");
  const [coverChanged, setCoverChanged] = useState(false);
  const [error, setError] = useState("");

  async function handleCover(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setCoverUploading(true);
    setError("");
    try {
      setCoverUrl(await uploadImage(file, "posts"));
      setCoverChanged(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    }
    setCoverUploading(false);
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span>Title</span>
        <input name="title" defaultValue={initialValues?.title} required className="rounded border p-3" />
      </label>

      <label className="flex flex-col gap-1">
        <span>Slug</span>
        <input
          name="slug"
          defaultValue={initialValues?.slug}
          placeholder="Generated from the title if left blank"
          className="rounded border p-3"
        />
      </label>

      <div className="flex flex-col gap-2">
        <span>Cover image</span>
        {coverUrl && <img src={coverUrl} alt="" className="max-h-60 w-fit rounded" />}
        <input type="file" accept="image/*" onChange={handleCover} />
        {coverUrl && (
          <button
            type="button"
            onClick={() => {
              setCoverUrl("");
              setCoverChanged(true);
            }}
            className="w-fit rounded border px-3 py-1"
          >
            Remove cover
          </button>
        )}
        {error && <p role="alert">{error}</p>}
        <input type="hidden" name="coverUrl" value={coverUrl} />
        <input type="hidden" name="coverChanged" value={String(coverChanged)} />
      </div>

      <label className="flex flex-col gap-1">
        <span>Excerpt</span>
        <textarea name="excerpt" defaultValue={initialValues?.excerpt} rows={3} className="rounded border p-3" />
      </label>

      <label className="flex flex-col gap-1">
        <span>SEO description</span>
        <textarea
          name="seoDescription"
          defaultValue={initialValues?.seoDescription}
          rows={3}
          className="rounded border p-3"
        />
      </label>

      <fieldset className="flex flex-wrap gap-3">
        <legend className="mb-2">Categories</legend>
        {categories.map((category) => (
          <label key={category.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              name="categoryIds"
              value={category.id}
              defaultChecked={initialValues?.categoryIds.includes(category.id)}
            />
            {category.title}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-1">
        <span>Post content</span>
        <RichTextEditor initialHtml={initialValues?.bodyHtml ?? ""} onUploadStateChange={setBodyUploading} />
      </div>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="featured" defaultChecked={initialValues?.featured} />
        Featured
      </label>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="published" defaultChecked={initialValues?.published} />
        Published
      </label>

      <SaveButton label={submitLabel} uploading={bodyUploading || coverUploading} />
    </form>
  );
}