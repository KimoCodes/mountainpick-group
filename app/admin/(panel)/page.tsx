import type { Metadata } from "next";
import Link from "next/link";
import { getAdminStats } from "@/lib/projects";
import { PROJECT_STATUS_LABELS, PROJECT_STATUSES, type ProjectStatus } from "@/lib/project-validation";

export const metadata: Metadata = { title: "Dashboard" };

function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="border border-navy/10 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-navy/55">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-sm text-navy/60">{hint}</p> : null}
    </div>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const counts = new Map(stats.byStatus.map((row) => [row.status as ProjectStatus, row._count]));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-navy/65">Portfolio overview and recent activity.</p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          New project
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total projects" value={stats.total} />
        <StatCard label="Live" value={stats.published} hint="Published & visible" />
        <StatCard label="Drafts" value={stats.drafts} hint="Not yet published" />
        <StatCard label="Archived" value={stats.archived} />
        <StatCard label="Featured" value={stats.featured} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="border border-navy/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/55">Projects by status</h2>
          <ul className="mt-4 space-y-3">
            {PROJECT_STATUSES.map((status) => (
              <li key={status} className="flex items-center justify-between border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
                <span className="text-sm font-medium">{PROJECT_STATUS_LABELS[status]}</span>
                <span className="text-sm tabular-nums text-navy/70">{counts.get(status) ?? 0}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-navy/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/55">Recently updated</h2>
            <Link href="/admin/projects" className="text-sm font-medium text-forest hover:underline">
              All projects
            </Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="mt-4 text-sm text-navy/65">No projects yet. Create the first one.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {stats.recent.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
                  <div className="min-w-0">
                    <Link href={`/admin/projects/${project.id}`} className="block truncate text-sm font-medium hover:text-forest">
                      {project.title}
                    </Link>
                    <p className="text-xs text-navy/55">
                      {PROJECT_STATUS_LABELS[project.status]}
                      {project.published && !project.archived ? " · Live" : project.archived ? " · Archived" : " · Draft"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-navy/50">
                    {project.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
