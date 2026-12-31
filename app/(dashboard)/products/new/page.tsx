import ProductForm from "@/components/ProductForm";
import { requireAdmin } from "@/lib/session";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Add product</h1>
      <ProductForm />
    </main>
  );
}