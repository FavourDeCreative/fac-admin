"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { saveAdminProfile } from "@/app/(dashboard)/settings/profile-actions";
import { uploadImage } from "@/lib/uploadImage";

function SaveButton({ uploading }: { uploading: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || uploading}
      className="admin-button admin-button--primary rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition disabled:opacity-50"
    >
      {pending ? "Saving..." : uploading ? "Uploading photo..." : "Save profile"}
    </button>
  );
}

export default function AdminProfileForm({
  nickname,
  initialPhotoUrl,
}: {
  nickname: string;
  initialPhotoUrl: string;
}) {
  const [displayName, setDisplayName] = useState(nickname);
  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      setPhotoUrl(await uploadImage(file, "admin"));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      action={saveAdminProfile}
      className="admin-form-card flex max-w-3xl flex-col gap-5 rounded-xl p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="admin-panel-title text-base font-semibold">Admin profile</h2>
        <p className="admin-page-subtitle mt-1 text-sm">
          Personalize the name and photo shown in the admin panel. Login details stay unchanged.
        </p>
      </div>

      <label className="flex flex-col gap-1">
        <span className="admin-form-label text-sm font-medium">Nickname</span>
        <input
          name="nickname"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          maxLength={40}
          required
          className="admin-control rounded-lg p-3 text-sm outline-none"
        />
      </label>

      <div className="flex flex-col gap-3">
        <span className="admin-form-label text-sm font-medium">Profile photo</span>
        <div className="flex items-center gap-4">
          {photoUrl ? (
            <img src={photoUrl} alt="Admin profile preview" className="admin-profile-preview h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="admin-profile-fallback grid h-16 w-16 place-items-center rounded-full text-xl font-semibold">
              {displayName.trim().slice(0, 1).toUpperCase() || "A"}
            </span>
          )}
          <div className="flex flex-col items-start gap-2">
            <input type="file" accept="image/*" onChange={handlePhoto} />
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl("")}
                className="admin-danger-link text-sm font-medium"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
        <input type="hidden" name="photoUrl" value={photoUrl} />
      </div>

      {error && <p role="alert" className="admin-error text-sm">{error}</p>}
      <SaveButton uploading={uploading} />
    </form>
  );
}
