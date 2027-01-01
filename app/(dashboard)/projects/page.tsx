import ContentList, { toContentListItem } from "@/components/ContentList";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import { deleteManagedContent } from "@/app/(dashboard)/content-actions";

export default async function ProjectsPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("projects").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Projects"
      emptyMessage="No projects yet."
      createHref="/projects/new"
      createLabel="Add project"
      deleteAction={deleteManagedContent.bind(null, "projects")}
      items={snapshot.docs.map((doc) => ({
        ...toContentListItem(doc.id, doc.data()),
        editHref: `/projects/${encodeURIComponent(doc.id)}`,
      }))}
    />
  );
}