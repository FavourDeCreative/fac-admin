"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createProduct } from "@/app/(dashboard)/products/actions";
import { uploadImage } from "@/lib/uploadImage";

function SaveButton({ uploading }: { uploading: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending || uploading} className="rounded border p-3">
      {pending ? "Saving..." : uploading ? "Uploading..." : "Save product"}
    </button>
  );
}

export default function ProductForm() {
  const [images, setImages] = useState<string[]>([]);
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
    <form action={createProduct} className="flex flex-col gap-4">
      <input name="name" placeholder="Product name" required className="rounded border p-3" />
      <input name="price" type="number" min="0" step="0.01" placeholder="Price (₦)" required className="rounded border p-3" />
      <input name="stock" type="number" min="0" step="1" placeholder="Stock quantity" required className="rounded border p-3" />
      <input name="category" placeholder="Category" className="rounded border p-3" />
      <textarea name="description" placeholder="Description" rows={5} className="rounded border p-3" />

      <input type="file" accept="image/*" multiple onChange={handleFiles} />
      {error && <p>{error}</p>}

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

      <label className="flex items-center gap-2">
        <input type="checkbox" name="published" />
        Published
      </label>

      <SaveButton uploading={uploading} />
    </form>
  );
}