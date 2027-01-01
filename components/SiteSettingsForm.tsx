"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { saveSiteSettings } from "@/app/(dashboard)/settings/actions";
import { uploadImage } from "@/lib/uploadImage";

type SiteSettings = {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroDescription: string;
  phone: string;
  address: string;
  bookingUrl: string;
  shopUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  seoDescription: string;
  heroImageUrl: string;
};

function SaveButton({ uploading }: { uploading: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || uploading}
      className="w-fit rounded border px-4 py-2 disabled:opacity-50"
    >
      {pending ? "Saving..." : uploading ? "Uploading image..." : "Save settings"}
    </button>
  );
}

export default function SiteSettingsForm({
  initialValues,
}: {
  initialValues: SiteSettings;
}) {
  const [heroImageUrl, setHeroImageUrl] = useState(initialValues.heroImageUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      setHeroImageUrl(await uploadImage(file, "settings"));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={saveSiteSettings} className="flex max-w-3xl flex-col gap-5">
      <section className="admin-form-section flex flex-col gap-3 rounded-xl p-5 shadow-sm sm:p-6">
        <h2 className="admin-panel-title font-semibold">Branding and homepage</h2>
        <Field label="Site name" name="siteName" value={initialValues.siteName} />
        <Field label="Tagline" name="tagline" value={initialValues.tagline} />
        <Field label="Homepage heading" name="heroTitle" value={initialValues.heroTitle} />
        <TextArea label="Homepage introduction" name="heroDescription" value={initialValues.heroDescription} />
        <div className="flex flex-col gap-2">
          <span>Homepage image</span>
          {heroImageUrl && <img src={heroImageUrl} alt="" className="max-h-60 w-fit rounded" />}
          <input type="file" accept="image/*" onChange={handleImage} />
          {heroImageUrl && (
            <button
              type="button"
              onClick={() => setHeroImageUrl("")}
              className="w-fit rounded border px-3 py-1"
            >
              Remove image
            </button>
          )}
          <input type="hidden" name="heroImageUrl" value={heroImageUrl} />
        </div>
      </section>

      <section className="admin-form-section flex flex-col gap-3 rounded-xl p-5 shadow-sm sm:p-6">
        <h2 className="admin-panel-title font-semibold">Contact and links</h2>
        <Field label="Phone" name="phone" value={initialValues.phone} />
        <Field label="Address" name="address" value={initialValues.address} />
        <Field label="Booking link" name="bookingUrl" value={initialValues.bookingUrl} placeholder="/contact or https://..." />
        <Field label="Shop link" name="shopUrl" value={initialValues.shopUrl} placeholder="/shop or https://..." />
        <Field label="Instagram URL" name="instagramUrl" value={initialValues.instagramUrl} />
        <Field label="Facebook URL" name="facebookUrl" value={initialValues.facebookUrl} />
        <Field label="TikTok URL" name="tiktokUrl" value={initialValues.tiktokUrl} />
      </section>

      <section className="admin-form-section flex flex-col gap-3 rounded-xl p-5 shadow-sm sm:p-6">
        <h2 className="admin-panel-title font-semibold">Search engine preview</h2>
        <TextArea label="Default SEO description" name="seoDescription" value={initialValues.seoDescription} />
      </section>

      {error && <p role="alert" className="admin-error">{error}</p>}
      <SaveButton uploading={uploading} />
    </form>
  );
}

function Field({
  label,
  name,
  value,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="admin-form-label">{label}</span>
      <input
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        className="admin-control rounded-lg p-3"
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  value,
}: {
  label: string;
  name: string;
  value: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="admin-form-label">{label}</span>
      <textarea name={name} defaultValue={value} rows={4} className="admin-control rounded-lg p-3" />
    </label>
  );
}
