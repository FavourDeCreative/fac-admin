import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/session";

export default async function ProjectsPage() {
  await requireAdmin();
  const snapshot = await adminDb.collection("projects").orderBy("createdAt", "desc").get();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Projects</h1>

      {snapshot.docs.map((doc) => {
        const project = doc.data();

        return (
          <div key={doc.id} className="flex items-center gap-4 rounded border p-3">
            {project.coverImage?.url && (
              <img src={project.coverImage.url} alt={project.title} className="h-16 w-16 rounded object-cover" />
            )}
            <div>
              <p className="font-bold">{project.title}</p>
              <p>
                {project.vehicle} · {project.published ? "Published" : "Draft"}
              </p>
            </div>
          </div>
        );
      })}
    </main>
  );
}