// import type { Metadata } from "next";
// import Link from "next/link";
// import { Search } from "lucide-react";
// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { ProjectCard } from "@/components/projects/ProjectCard";
// import { StatusBadge } from "@/components/projects/StatusBadge";
// import { listPublishedProjects, getProjectFacets } from "@/lib/projects";
// import {
//   PROJECT_STATUSES,
//   PROJECT_STATUS_LABELS,
//   parseProjectFilters,
//   hasActiveFilters,
// } from "@/lib/project-validation";

// export const metadata: Metadata = pageMetadata({
//   title: "Projects",
//   description:
//     "Explore Tensorafrica's portfolio: ongoing, in-progress, available, sold and completed projects across our areas of interest.",
//   path: "/projects",
// });

// const inputBase =
//   "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

// export default async function ProjectsPage({
//   searchParams,
// }: {
//   searchParams: Promise<Record<string, string | string[] | undefined>>;
// }) {
//   const filters = parseProjectFilters(await searchParams);
//   const [projects, facets] = await Promise.all([listPublishedProjects(filters), getProjectFacets()]);
//   const filtering = hasActiveFilters(filters);

//   return (
//     <>
//       <PageHeader
//         title="Projects"
//         lead="A portfolio of projects Tensorafrica is executing, developing, making available for investment or acquisition, and has delivered."
//       />
//       <Section>
//         {/* Status legend */}
//         <ul className="mb-10 flex flex-wrap gap-3" aria-label="Project statuses">
//           {PROJECT_STATUSES.map((status) => {
//             const count = facets.statusCounts.get(status) ?? 0;
//             return (
//               <li key={status} className="flex items-center gap-2" title={undefined}>
//                 <StatusBadge status={status} />
//                 <span className="text-sm text-navy/70">
//                   {count} {count === 1 ? "project" : "projects"}
//                   <span className="sr-only"> with this status</span>
//                 </span>
//               </li>
//             );
//           })}
//         </ul>

//         {/* Filters — plain GET form, works without JavaScript */}
//         <form
//           method="get"
//           action="/projects"
//           className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
//           aria-label="Filter projects"
//         >
//           <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
//             <div>
//               <label htmlFor="q" className="text-sm font-medium text-navy">
//                 Search
//               </label>
//               <div className="relative">
//                 <input
//                   id="q"
//                   name="q"
//                   type="search"
//                   defaultValue={filters.q}
//                   maxLength={100}
//                   placeholder="Title, keyword or location"
//                   className={`${inputBase} pr-10`}
//                 />
//                 <Search
//                   aria-hidden="true"
//                   className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/70"
//                 />
//               </div>
//             </div>
//             <div>
//               <label htmlFor="status" className="text-sm font-medium text-navy">
//                 Status
//               </label>
//               <select id="status" name="status" defaultValue={filters.status ?? ""} className={inputBase}>
//                 <option value="">All statuses</option>
//                 {PROJECT_STATUSES.map((s) => (
//                   <option key={s} value={s}>
//                     {PROJECT_STATUS_LABELS[s]}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div>
//               <label htmlFor="category" className="text-sm font-medium text-navy">
//                 Category
//               </label>
//               <select id="category" name="category" defaultValue={filters.category ?? ""} className={inputBase}>
//                 <option value="">All categories</option>
//                 {facets.categories.map((c) => (
//                   <option key={c} value={c}>
//                     {c}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="flex h-full flex-col justify-end">
//               <button
//                 type="submit"
//                 className="inline-flex min-h-[46px] items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//               >
//                 Apply filters
//               </button>
//             </div>
//           </div>
//           <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
//             <label className="flex cursor-pointer items-center gap-2 text-sm text-navy/80">
//               <input
//                 type="checkbox"
//                 name="featured"
//                 value="1"
//                 defaultChecked={filters.featured}
//                 className="h-4 w-4 border-navy/30"
//               />
//               Featured projects only
//             </label>
//             {filtering ? (
//               <Link href="/projects" className="text-sm font-medium text-forest underline underline-offset-4">
//                 Clear filters
//               </Link>
//             ) : null}
//           </div>
//         </form>

//         {projects.length === 0 ? (
//           <div className="border border-navy/10 bg-white px-6 py-14 text-center">
//             <p className="text-lg font-medium text-navy">No projects match your filters.</p>
//             <p className="mt-2 text-navy/70">Try a different search term, status or category.</p>
//             <Link
//               href="/projects"
//               className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//             >
//               Show all projects
//             </Link>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
//             {projects.map((project) => (
//               <ProjectCard key={project.id} project={project} />
//             ))}
//           </div>
//         )}
//       </Section>
//     </>
//   );
// }




import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { listPublishedProjects, getProjectFacets } from "@/lib/projects";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, parseProjectFilters, hasActiveFilters } from "@/lib/project-validation";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Browse software projects on Tensorafrica by status and category.",
  path: "/projects",
});

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseProjectFilters(await searchParams);
  const [projects, facets] = await Promise.all([listPublishedProjects(filters), getProjectFacets()]);

  const next = [
    { title: "Have an idea?", text: "Tell us what you want built.", href: "/start-a-project", label: "Start a project" },
    { title: "Built something?", text: "List your software for buyers.", href: "/sell", label: "Sell software" },
    { title: "Want a team?", text: "Find people to build with.", href: "/collaboration", label: "Collaborate" },
  ];
  const pill = "rounded-full border border-[#0B2A7B]/15 bg-white";
  const heading = "border-l-4 pl-3 text-xl font-bold";

  return (
    <div className="min-h-screen bg-[#F1F5FD] px-6 pb-20 text-[#0B2A7B]">
      {/* Soft glow and dot grid behind the heading */}
      <header className="relative mx-auto max-w-5xl py-14">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-2/3 [background-image:radial-gradient(#1F7BF2_1px,transparent_1px),radial-gradient(closest-side,rgba(111,174,255,.4),transparent)] [background-size:24px_24px,100%_100%] [mask-image:radial-gradient(closest-side,black,transparent)]" />
        <div className="relative">
          <nav aria-label="Breadcrumb" className={`${pill} inline-flex gap-3 px-4 py-1.5 text-sm`}>
            <Link href="/">Home</Link>
            <span aria-hidden>•</span>
            <span aria-current="page">Projects</span>
          </nav>
          <h1 className="mt-8 text-3xl font-bold tracking-tight md:text-5xl">Discover projects, find your next build</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-[#0B2A7B]/70">Explore what is being developed, what is available and what has been delivered.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_16rem]">
        <section>
          <h2 className={`${heading} border-[#1F7BF2]`}>Projects</h2>

          {/* Plain GET form: works without JavaScript */}
          <form action="/projects" aria-label="Filter projects" className="mt-4">
            <div className={`${pill} flex p-1.5 shadow-md`}>
              <input name="q" type="search" aria-label="Search" placeholder="Search projects..." maxLength={100} defaultValue={filters.q} className="min-w-0 flex-1 rounded-full bg-transparent px-4 text-sm" />
              <button type="submit" className="rounded-full bg-[#0B2A7B] px-5 py-2 text-sm font-semibold text-white">Search</button>
            </div>
            <details className="mt-3 text-sm" open={hasActiveFilters(filters)}>
              <summary className="cursor-pointer font-semibold">Filters</summary>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <select name="status" aria-label="Status" defaultValue={filters.status ?? ""} className={`${pill} px-4 py-2`}>
                  <option value="">All statuses</option>
                  {PROJECT_STATUSES.map((st) => (
                    <option key={st} value={st}>{PROJECT_STATUS_LABELS[st]} ({facets.statusCounts.get(st) ?? 0})</option>
                  ))}
                </select>
                <select name="category" aria-label="Category" defaultValue={filters.category ?? ""} className={`${pill} px-4 py-2`}>
                  <option value="">All categories</option>
                  {facets.categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="featured" value="1" defaultChecked={filters.featured} />
                  Featured
                </label>
                {hasActiveFilters(filters) ? <Link href="/projects" className="underline">Clear</Link> : null}
              </div>
            </details>
          </form>

          {projects.length === 0 ? (
            <p className="py-16 text-center">No projects found. Try another search or clear the filters.</p>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {projects.map((p) => (
                <li key={p.id} className="flex flex-col rounded-2xl border border-[#0B2A7B]/10 bg-gradient-to-b from-[#F1F5FD] to-white to-40% p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="flex items-center gap-4">
                    <span
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white bg-cover bg-center text-lg font-bold shadow"
                      style={p.coverImage ? { backgroundImage: `url("${p.coverImage}")` } : undefined}
                    >
                      {p.coverImage ? null : p.title.charAt(0)}
                    </span>
                    <div>
                      <p className="text-xs text-[#1F7BF2]">{p.category}</p>
                      <h3 className="font-bold leading-snug">{p.title}</h3>
                    </div>
                  </div>
                  <p className={`${pill} mt-4 self-start px-3 py-1 text-xs font-semibold`}>{PROJECT_STATUS_LABELS[p.status]}</p>
                  <p className="my-4 line-clamp-3 text-sm leading-relaxed text-[#0B2A7B]/70">{p.summary}</p>
                  <Link href={`/projects/${p.slug}`} className={`${pill} mt-auto py-2.5 text-center text-sm font-semibold text-[#1F7BF2] hover:bg-[#F1F5FD]`}>
                    View details<span className="sr-only"> of {p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside>
          <h2 className={`${heading} border-[#6FAEFF]`}>Get involved</h2>
          {next.map((n) => (
            <div key={n.href} className="mt-4 rounded-2xl border border-[#0B2A7B]/10 p-5 shadow-sm">
              <h3 className="font-bold">{n.title}</h3>
              <p className="mt-1 text-sm text-[#0B2A7B]/70">{n.text}</p>
              <Link href={n.href} className={`${pill} mt-4 block py-2 text-center text-sm font-semibold`}>{n.label}</Link>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}