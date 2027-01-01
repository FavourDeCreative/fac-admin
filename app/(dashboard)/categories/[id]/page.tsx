import { notFound } from "next/navigation";
import ManagedContentForm from "@/components/ManagedContentForm";
import { updateManagedContent } from "@/app/(dashboard)/content-actions";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const snapshot = await adminDb.collection("categories").doc(id).get();
  const data = snapshot.data();
  if (!data) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Edit category</h1>
      <ManagedContentForm
        kind="categories"
        action={updateManagedContent.bind(null, "categories", id)}
        submitLabel="Save changes"
        initialValues={{
          title: String(data.title ?? ""),
          slug: String(data.slug ?? ""),
          description: String(data.description ?? ""),
          bodyHtml: "",
          published: data.published === true,
          imageUrl: "",
        }}
      />
    </main>
  );
}
