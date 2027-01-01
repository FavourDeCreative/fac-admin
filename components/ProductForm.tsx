"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { uploadImage } from "@/lib/uploadImage";

type ProductFormValues = {
  name: string;
  slug: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  images: string[];
};

function ProductSubmitButton({
  uploading,
  label,
  status,
  primary = false,
}: {
  uploading: boolean;
  label: string;
  status: "published" | "draft";
  primary?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      name="publishStatus"
      value={status}
      disabled={pending || uploading}
      className={`admin-button ${primary ? "admin-button--primary" : "admin-button--secondary"} rounded-lg px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? "Saving..." : uploading ? "Uploading..." : label}
    </button>
  );
}

export default function ProductForm({
  action,
  initialValues,
}: {
  action: (formData: FormData) => Promise<void>;
  initialValues?: ProductFormValues;
}) {
  const [images, setImages] = useState<string[]>(initialValues?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setUploading(true);
    setError("");

    try {
      const urls = await Promise.all(files.map((file) => uploadImage(file)));
      setImages((current) => [...current, ...urls]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    }

    setUploading(false);
  }

  return (
    <form action={action} className="admin-form-card flex flex-col gap-4 rounded-xl p-5 shadow-sm sm:p-6">
      <input name="name" placeholder="Product name" defaultValue={initialValues?.name} required className="rounded border p-3" />
      <input name="slug" placeholder="Product slug (generated from name if blank)" defaultValue={initialValues?.slug} className="rounded border p-3" />
      <input name="price" type="number" min="0" step="0.01" placeholder="Price (₦)" defaultValue={initialValues?.price} required className="rounded border p-3" />
      <input name="stock" type="number" min="0" step="1" placeholder="Stock quantity" defaultValue={initialValues?.stock} required className="rounded border p-3" />
      <input name="category" placeholder="Category" defaultValue={initialValues?.category} className="rounded border p-3" />
      <textarea name="description" placeholder="Description" defaultValue={initialValues?.description} rows={5} className="rounded border p-3" />

      <input type="file" accept="image/*" multiple onChange={handleFiles} />
      {error && <p role="alert" className="admin-error">{error}</p>}

      <div className="flex flex-wrap gap-3">
        {images.map((url) => (
          <div key={url} className="flex flex-col gap-1">
            <img src={url} alt="" className="h-24 w-24 rounded object-cover" />
            <input type="hidden" name="images" value={url} />
            <button type="button" onClick={() => setImages((current) => current.filter((item) => item !== url))}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <ProductSubmitButton
          uploading={uploading}
          label="Publish"
          status="published"
          primary
        />
        <ProductSubmitButton
          uploading={uploading}
          label="Save to draft"
          status="draft"
        />
      </div>
    </form>
  );
}