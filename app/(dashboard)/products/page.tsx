import ContentList, { toContentListItem } from "@/components/ContentList";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import { deleteProduct } from "./actions";

export default async function ProductsPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("products").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Products"
      emptyMessage="No products yet."
      createHref="/products/new"
      createLabel="Add product"
      deleteAction={deleteProduct}
      items={snapshot.docs.map((doc) => {
        const product = doc.data();
        return {
          ...toContentListItem(doc.id, {
            ...product,
            coverImage: Array.isArray(product.images) ? product.images[0] : "",
          }),
          meta: `₦${Number(product.price ?? 0).toLocaleString()} · ${Number(product.stock ?? 0)} in stock${product.category ? ` · ${product.category}` : ""}`,
          editHref: `/products/${encodeURIComponent(doc.id)}`,
        };
      })}
    />
  );
}