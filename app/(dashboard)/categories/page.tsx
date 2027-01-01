import ContentList, { toContentListItem } from "@/components/ContentList";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import { deleteManagedContent } from "@/app/(dashboard)/content-actions";

export default async function CategoriesPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("categories").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Categories"
      emptyMessage="No categories yet."
      createHref="/categories/new"
      createLabel="Add category"
      deleteAction={deleteManagedContent.bind(null, "categories")}
      items={snapshot.docs.map((doc) => ({
        ...toContentListItem(doc.id, doc.data()),
        editHref: `/categories/${encodeURIComponent(doc.id)}`,
      }))}
    />
  );
}
