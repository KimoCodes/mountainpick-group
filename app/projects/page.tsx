import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { StatusBadge } from "@/components/projects/StatusBadge";
import { listPublishedProjects, getProjectFacets } from "@/lib/projects";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  parseProjectFilters,
  hasActiveFilters,
} from "@/lib/project-validation";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Explore Mountainpick Africa's portfolio: ongoing, in-progress, available, sold and completed projects across our areas of interest.",
  path: "/projects",
});

const inputBase =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseProjectFilters(await searchParams);
  const [projects, facets] = await Promise.all([listPublishedProjects(filters), getProjectFacets()]);
  const filtering = hasActiveFilters(filters);

  return (
    <>
      <PageHeader
        title="Projects"
        lead="A portfolio of projects Mountainpick Africa is executing, developing, making available for investment or acquisition, and has delivered."
      />
      <Section>
        {/* Status legend */}
        <ul className="mb-10 flex flex-wrap gap-3" aria-label="Project statuses">
          {PROJECT_STATUSES.map((status) => {
            const count = facets.statusCounts.get(status) ?? 0;
            return (
              <li key={status} className="flex items-center gap-2" title={undefined}>
                <StatusBadge status={status} />
                <span className="text-sm text-navy/70">
                  {count} {count === 1 ? "project" : "projects"}
                  <span className="sr-only"> with this status</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Filters — plain GET form, works without JavaScript */}
        <form
          method="get"
          action="/projects"
          className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
          aria-label="Filter projects"
        >
          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
            <div>
              <label htmlFor="q" className="text-sm font-medium text-navy">
                Search
              </label>
              <div className="relative">
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={filters.q}
                  maxLength={100}
                  placeholder="Title, keyword or location"
                  className={`${inputBase} pr-10`}
                />
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/70"
                />
              </div>
            </div>
            <div>
              <label htmlFor="status" className="text-sm font-medium text-navy">
                Status
              </label>
              <select id="status" name="status" defaultValue={filters.status ?? ""} className={inputBase}>
                <option value="">All statuses</option>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="category" className="text-sm font-medium text-navy">
                Category
              </label>
              <select id="category" name="category" defaultValue={filters.category ?? ""} className={inputBase}>
                <option value="">All categories</option>
                {facets.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex h-full flex-col justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[46px] items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
              >
                Apply filters
              </button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-navy/80">
              <input
                type="checkbox"
                name="featured"
                value="1"
                defaultChecked={filters.featured}
                className="h-4 w-4 border-navy/30"
              />
              Featured projects only
            </label>
            {filtering ? (
              <Link href="/projects" className="text-sm font-medium text-forest underline underline-offset-4">
                Clear filters
              </Link>
            ) : null}
          </div>
        </form>

        {projects.length === 0 ? (
          <div className="border border-navy/10 bg-white px-6 py-14 text-center">
            <p className="text-lg font-medium text-navy">No projects match your filters.</p>
            <p className="mt-2 text-navy/70">Try a different search term, status or category.</p>
            <Link
              href="/projects"
              className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Show all projects
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
