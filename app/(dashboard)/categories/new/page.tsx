import ManagedContentForm from "@/components/ManagedContentForm";
import { createManagedContent } from "@/app/(dashboard)/content-actions";
import { requireAdmin } from "@/lib/session";

export default async function NewCategoryPage() {
  await requireAdmin();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Add category</h1>
      <ManagedContentForm
        kind="categories"
        action={createManagedContent.bind(null, "categories")}
        submitLabel="Create category"
      />
    </main>
  );
}
