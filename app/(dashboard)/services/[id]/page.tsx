import { notFound } from "next/navigation";
import ManagedContentForm from "@/components/ManagedContentForm";
import { updateManagedContent } from "@/app/(dashboard)/content-actions";
import { adminDb } from "@/lib/firebase-admin";
import { bodyToEditorHtml } from "@/lib/post-content";
import { toContentListItem } from "@/components/ContentList";
import { requireAdmin } from "@/lib/session";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const snapshot = await adminDb.collection("services").doc(id).get();
  const data = snapshot.data();
  if (!data) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Edit service</h1>
      <ManagedContentForm
        kind="services"
        action={updateManagedContent.bind(null, "services", id)}
        submitLabel="Save changes"
        initialValues={{
          title: String(data.title ?? ""),
          slug: String(data.slug ?? ""),
          description: "",
          shortDescription: String(data.shortDescription ?? ""),
          bodyHtml: bodyToEditorHtml(data.description),
          published: data.published === true,
          imageUrl: toContentListItem(id, data).coverUrl,
          benefits: Array.isArray(data.benefits) ? data.benefits.map(String) : [],
          order: Number(data.order ?? 999),
        }}
      />
    </main>
  );
}
