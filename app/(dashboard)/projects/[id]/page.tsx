import { notFound } from "next/navigation";
import ManagedContentForm from "@/components/ManagedContentForm";
import { updateManagedContent } from "@/app/(dashboard)/content-actions";
import { adminDb } from "@/lib/firebase-admin";
import { bodyToEditorHtml } from "@/lib/post-content";
import { toContentListItem } from "@/components/ContentList";
import { requireAdmin } from "@/lib/session";

function dateInput(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") return value.slice(0, 10);
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate().toISOString().slice(0, 10);
  }
  return "";
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [project, serviceSnapshot] = await Promise.all([
    adminDb.collection("projects").doc(id).get(),
    adminDb.collection("services").orderBy("title").get(),
  ]);
  const data = project.data();
  if (!data) notFound();

  const services = serviceSnapshot.docs.map((doc) => ({
    id: doc.id,
    title: String(doc.data().title ?? "Untitled service"),
  }));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Edit project</h1>
      <ManagedContentForm
        kind="projects"
        action={updateManagedContent.bind(null, "projects", id)}
        submitLabel="Save changes"
        services={services}
        initialValues={{
          title: String(data.title ?? ""),
          slug: String(data.slug ?? ""),
          description: "",
          bodyHtml: bodyToEditorHtml(data.description),
          published: data.published === true,
          imageUrl: toContentListItem(id, data).coverUrl,
          vehicle: String(data.vehicle ?? ""),
          completedAt: dateInput(data.completedAt),
          serviceId: String(data.serviceId ?? ""),
          featured: data.featured === true,
          galleryUrls: Array.isArray(data.gallery)
            ? data.gallery
                .map((image: unknown) => toContentListItem(id, { coverImage: image }).coverUrl)
                .filter(Boolean)
            : [],
        }}
      />
    </main>
  );
}
