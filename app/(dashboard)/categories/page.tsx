import ContentList, { toContentListItem } from "@/components/ContentList";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function CategoriesPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("categories").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Categories"
      emptyMessage="No categories yet."
      items={snapshot.docs.map((doc) => toContentListItem(doc.id, doc.data()))}
    />
  );
}
