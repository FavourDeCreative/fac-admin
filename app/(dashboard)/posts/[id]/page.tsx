import { notFound } from "next/navigation";
import PostForm from "@/components/PostForm";
import { updatePost } from "@/app/(dashboard)/posts/actions";
import { adminDb } from "@/lib/firebase-admin";
import { toPostFormValues } from "@/lib/post-content";
import { requireAdmin } from "@/lib/session";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const [post, categorySnapshot] = await Promise.all([
    adminDb.collection("posts").doc(id).get(),
    adminDb.collection("categories").orderBy("title").get(),
  ]);

  const data = post.data();
  if (!data) notFound();

  const categories = categorySnapshot.docs.map((doc) => ({
    id: doc.id,
    title: String(doc.data().title),
  }));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <h1 className="text-2xl font-bold">Edit blog post</h1>
      <PostForm
        action={updatePost.bind(null, id)}
        submitLabel="Save changes"
        categories={categories}
        initialValues={toPostFormValues(data)}
      />
    </main>
  );
}