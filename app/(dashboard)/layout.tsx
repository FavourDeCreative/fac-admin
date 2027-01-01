import AdminShell from "@/components/AdminShell";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const profileSnapshot = await adminDb.collection("adminProfiles").doc(user.uid).get();
  const profile = profileSnapshot.data();

  return (
    <AdminShell
      nickname={typeof profile?.nickname === "string" ? profile.nickname : "Admin"}
      photoUrl={typeof profile?.photoUrl === "string" ? profile.photoUrl : ""}
    >
      {children}
    </AdminShell>
  );
}