import AdminProfileForm from "@/components/AdminProfileForm";
import SiteSettingsForm from "@/components/SiteSettingsForm";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

const SETTINGS_FIELDS = [
  "siteName",
  "tagline",
  "heroTitle",
  "heroDescription",
  "phone",
  "address",
  "bookingUrl",
  "shopUrl",
  "instagramUrl",
  "facebookUrl",
  "tiktokUrl",
  "seoDescription",
  "heroImageUrl",
] as const;

const DEFAULT_SETTINGS: Partial<
  Record<(typeof SETTINGS_FIELDS)[number], string>
> = {
  siteName: "Favouritech Auto Concepts",
  tagline: "Driving Innovation. Enhancing Performance.",
  heroTitle: "Welcome to",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; profileSaved?: string }>;
}) {
  const user = await requireAdmin();
  const [snapshot, profileSnapshot, query] = await Promise.all([
    adminDb.collection("settings").doc("site").get(),
    adminDb.collection("adminProfiles").doc(user.uid).get(),
    searchParams,
  ]);
  const data = snapshot.data() ?? {};
  const profile = profileSnapshot.data() ?? {};
  const initialValues = Object.fromEntries(SETTINGS_FIELDS.map((field) => [
    field,
    String(
      data[field] ??
        DEFAULT_SETTINGS[field] ??
        "",
    ),
  ])) as Record<(typeof SETTINGS_FIELDS)[number], string>;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-5 p-5 sm:p-8">
      <div>
        <h1 className="admin-page-title text-2xl font-bold">Site settings</h1>
        <p className="admin-page-subtitle mt-1 text-sm">
          Manage public site branding and contact links. Admin sign-in credentials are not editable here.
        </p>
        <p className="admin-settings-notice mt-2 rounded-lg p-3 text-sm">
          These values are stored in Firestore at <code>settings/site</code>. The public website must read this document for
          branding and contact changes to appear there.
        </p>
      </div>
      {query.saved === "1" && <p role="status" className="admin-success">Settings saved.</p>}
      {query.profileSaved === "1" && <p role="status" className="admin-success">Admin profile saved.</p>}
      <AdminProfileForm
        nickname={typeof profile.nickname === "string" ? profile.nickname : "Admin"}
        initialPhotoUrl={typeof profile.photoUrl === "string" ? profile.photoUrl : ""}
      />
      <SiteSettingsForm initialValues={initialValues} />
    </main>
  );
}