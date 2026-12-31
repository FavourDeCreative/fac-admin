import PostForm from "@/components/PostForm";
import { createPost } from "@/app/(dashboard)/posts/actions";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function NewPostPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("categories").orderBy("title").get();
  const categories = snapshot.docs.map((doc) => ({ id: doc.id, title: String(doc.data().title) }));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Add blog post</h1>
      <PostForm action={createPost} submitLabel="Create post" categories={categories} />
    </main>
  );
}