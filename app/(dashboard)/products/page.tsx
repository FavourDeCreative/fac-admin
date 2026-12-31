import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import { deleteProduct } from "./actions";

export default async function ProductsPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("products").orderBy("createdAt", "desc").get();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Products</h1>
      <Link href="/products/new" className="w-fit rounded border px-4 py-2">
        Add product
      </Link>

      {snapshot.empty && <p>No products yet.</p>}

      {snapshot.docs.map((doc) => {
        const product = doc.data();

        return (
          <div key={doc.id} className="flex items-center gap-4 rounded border p-3">
            {product.images?.[0] && (
              <img src={product.images[0]} alt={product.name} className="h-16 w-16 rounded object-cover" />
            )}
            <div className="flex-1">
              <p className="font-bold">{product.name}</p>
              <p>
                ₦{product.price.toLocaleString()} · {product.stock} in stock ·{" "}
                {product.published ? "Published" : "Draft"}
              </p>
            </div>
            <form action={deleteProduct.bind(null, doc.id)}>
              <button type="submit">Delete</button>
            </form>
          </div>
        );
      })}
    </main>
  );
}