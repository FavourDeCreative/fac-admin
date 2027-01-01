import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/app/(dashboard)/products/actions";
import { requireAdmin } from "@/lib/session";

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-5 sm:p-8">
      <h1 className="text-2xl font-bold">Add product</h1>
      <ProductForm action={createProduct} submitLabel="Create product" />
    </main>
  );
}