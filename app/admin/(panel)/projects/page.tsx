import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { listAllProjects } from "@/lib/projects";
import { PROJECT_STATUS_LABELS } from "@/lib/project-validation";
import { toggleProjectFlag } from "./actions";

export const metadata: Metadata = { title: "Projects" };

function FlagButton({ id, flag, active, label }: { id: string; flag: string; active: boolean; label: string }) {
  return (
    <form action={toggleProjectFlag} className="inline">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="flag" value={flag} />
      <button
        type="submit"
        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
          active
            ? "border-forest/40 bg-forest/10 text-forest hover:bg-forest/20"
            : "border-navy/20 bg-white text-navy/70 hover:border-navy/40 hover:text-navy"
        }`}
        title={`${active ? "Turn off" : "Turn on"} ${label.toLowerCase()}`}
      >
        {label}
      </button>
    </form>
  );
}

export default async function AdminProjectsPage() {
  const projects = await listAllProjects();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="mt-1 text-sm text-navy/70">
            {projects.length} {projects.length === 1 ? "project" : "projects"} in total.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No projects yet.</p>
          <p className="mt-2 text-sm text-navy/70">Create your first project to start building the portfolio.</p>
          <Link
            href="/admin/projects/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory hover:bg-navy-700"
          >
            New project
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/70">
                <th scope="col" className="px-4 py-3 font-semibold">Project</th>
                <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Flags</th>
                <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-navy/10 last:border-b-0 hover:bg-ivory/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/projects/${project.id}`} className="font-medium hover:text-forest">
                      {project.title}
                    </Link>
                    <p className="text-xs text-navy/70">/{project.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-navy/75">{project.category}</td>
                  <td className="px-4 py-3">
                    <span className="text-navy/80">{PROJECT_STATUS_LABELS[project.status]}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <FlagButton id={project.id} flag="published" active={project.published} label="Live" />
                      <FlagButton id={project.id} flag="featured" active={project.featured} label="Featured" />
                      <FlagButton id={project.id} flag="archived" active={project.archived} label="Archived" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-navy/70">
                    {project.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {project.published && !project.archived ? (
                        <Link href={`/projects/${project.slug}`} target="_blank" className="text-xs text-navy/70 hover:text-forest">
                          View ↗
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-navy hover:text-forest"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
