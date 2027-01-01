import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { updateProduct } from "@/app/(dashboard)/products/actions";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const snapshot = await adminDb.collection("products").doc(id).get();
  const product = snapshot.data();
  if (!product) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-5 sm:p-8">
      <h1 className="text-2xl font-bold">Edit product</h1>
      <ProductForm
        action={updateProduct.bind(null, id)}
        submitLabel="Save changes"
        initialValues={{
          name: String(product.name ?? ""),
          slug: String(product.slug ?? ""),
          price: Number(product.price ?? 0),
          stock: Number(product.stock ?? 0),
          category: String(product.category ?? ""),
          description: String(product.description ?? ""),
          images: Array.isArray(product.images) ? product.images.map(String) : [],
          published: product.published === true,
        }}
      />
    </main>
  );
}
