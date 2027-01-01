import ManagedContentForm from "@/components/ManagedContentForm";
import { createManagedContent } from "@/app/(dashboard)/content-actions";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function NewProjectPage() {
  await requireAdmin();
  const serviceSnapshot = await adminDb.collection("services").orderBy("title").get();
  const services = serviceSnapshot.docs.map((doc) => ({
    id: doc.id,
    title: String(doc.data().title ?? "Untitled service"),
  }));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Add project</h1>
      <ManagedContentForm
        kind="projects"
        action={createManagedContent.bind(null, "projects")}
        submitLabel="Create project"
        services={services}
      />
    </main>
  );
}
