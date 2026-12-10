import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import { getProjectById, listCategorySuggestions } from "@/lib/projects";
import { PROJECT_STATUS_LABELS } from "@/lib/project-validation";
import { updateProject } from "../actions";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, categorySuggestions] = await Promise.all([getProjectById(id), listCategorySuggestions()]);
  if (!project) notFound();

  const isLive = project.published && !project.archived;
  const action = updateProject.bind(null, project.id);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{project.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy/65">
            <span>{PROJECT_STATUS_LABELS[project.status]}</span>
            <span aria-hidden="true">·</span>
            <span className={isLive ? "font-medium text-forest" : "font-medium text-navy/70"}>
              {project.archived ? "Archived" : project.published ? "Live" : "Draft"}
            </span>
            <span aria-hidden="true">·</span>
            <span>/{project.slug}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isLive ? (
            <Link
              href={`/projects/${project.slug}`}
              target="_blank"
              className="text-sm font-medium text-forest underline-offset-4 hover:underline"
            >
              View public page ↗
            </Link>
          ) : null}
          <Link href="/admin/projects" className="text-sm text-navy/65 underline-offset-4 hover:underline">
            All projects
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <ProjectForm
          action={action}
          initial={{
            id: project.id,
            title: project.title,
            slug: project.slug,
            category: project.category,
            status: project.status,
            location: project.location,
            summary: project.summary,
            description: project.description,
            opportunities: project.opportunities,
            sortOrder: project.sortOrder,
            featured: project.featured,
            published: project.published,
            archived: project.archived,
            images: project.images.map((img) => ({ id: img.id, url: img.url })),
            documents: project.documents.map((doc) => ({
              id: doc.id,
              title: doc.title,
              url: doc.url,
              fileType: doc.fileType,
            })),
          }}
          categorySuggestions={categorySuggestions}
          submitLabel="Save changes"
        />
      </div>

      <div className="mt-14 border border-red-800/25 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-900">Danger zone</h2>
        <p className="mt-2 text-sm text-navy/70">
          Deleting removes the project and all of its images and documents from the public site. This cannot be undone.
        </p>
        <div className="mt-4">
          <DeleteProjectButton id={project.id} />
        </div>
      </div>
    </div>
  );
}
