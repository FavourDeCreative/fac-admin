import ContentList, { toContentListItem } from "@/components/ContentList";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function ServicesPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("services").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Services"
      emptyMessage="No services yet."
      items={snapshot.docs.map((doc) => toContentListItem(doc.id, doc.data()))}
    />
  );
}