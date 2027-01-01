import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";
import ContentList, { toContentListItem } from "@/components/ContentList";
import { deletePost } from "./actions";

export default async function PostsPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("posts").orderBy("createdAt", "desc").get();

  return (
    <ContentList
      title="Blog Posts"
      emptyMessage="No blog posts yet."
      createHref="/posts/new"
      createLabel="Add post"
      deleteAction={deletePost}
      items={snapshot.docs.map((doc) => ({
        ...toContentListItem(doc.id, doc.data()),
        editHref: `/posts/${encodeURIComponent(doc.id)}`,
      }))}
    />
  );
}