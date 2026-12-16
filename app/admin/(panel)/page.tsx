// import type { Metadata } from "next";
// import Link from "next/link";
// import { getAdminStats } from "@/lib/projects";
// import { getListingAdminStats } from "@/lib/listings";
// import { getInboxStats } from "@/lib/inquiries";
// import { formatPrice, LISTING_CONDITION_LABELS } from "@/lib/listing-validation";
// import { PROJECT_STATUS_LABELS, PROJECT_STATUSES, type ProjectStatus } from "@/lib/project-validation";

// export const metadata: Metadata = { title: "Dashboard" };

// function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
//   return (
//     <div className="border border-navy/10 bg-white p-5">
//       <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">{label}</p>
//       <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
//       {hint ? <p className="mt-1 text-sm text-navy/70">{hint}</p> : null}
//     </div>
//   );
// }

// export default async function AdminDashboardPage() {
//   const [stats, listingStats, inboxStats] = await Promise.all([
//     getAdminStats(),
//     getListingAdminStats(),
//     getInboxStats(),
//   ]);
//   const counts = new Map(stats.byStatus.map((row) => [row.status as ProjectStatus, row._count]));

//   return (
//     <div>
//       <div className="flex flex-wrap items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl font-semibold">Dashboard</h1>
//           <p className="mt-1 text-sm text-navy/70">Portfolio and marketplace overview.</p>
//         </div>
//         <div className="flex flex-wrap gap-3">
//           <Link
//             href="/admin/listings/new"
//             className="inline-flex min-h-11 items-center justify-center border border-navy/30 bg-white px-6 text-sm font-medium text-navy transition-colors hover:border-navy hover:bg-ivory"
//           >
//             New listing
//           </Link>
//           <Link
//             href="/admin/projects/new"
//             className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//           >
//             New project
//           </Link>
//         </div>
//       </div>

//       <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
//         <StatCard label="Total projects" value={stats.total} />
//         <StatCard label="Live" value={stats.published} hint="Published & visible" />
//         <StatCard label="Drafts" value={stats.drafts} hint="Not yet published" />
//         <StatCard label="Archived" value={stats.archived} />
//         <StatCard label="Featured" value={stats.featured} />
//       </div>

//       <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
//         <StatCard label="Total listings" value={listingStats.total} />
//         <StatCard label="Live listings" value={listingStats.published} hint="Published & visible" />
//         <StatCard label="Sold" value={listingStats.sold} />
//         <StatCard label="Listing drafts" value={listingStats.drafts} hint="Not yet published" />
//         <StatCard
//           label="Open inquiries"
//           value={inboxStats.open}
//           hint={inboxStats.newCount > 0 ? `${inboxStats.newCount} new` : inboxStats.open > 0 ? "In progress" : "Inbox is clear"}
//         />
//       </div>

//       <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
//         <section className="border border-navy/10 bg-white p-6">
//           <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Projects by status</h2>
//           <ul className="mt-4 space-y-3">
//             {PROJECT_STATUSES.map((status) => (
//               <li key={status} className="flex items-center justify-between border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
//                 <span className="text-sm font-medium">{PROJECT_STATUS_LABELS[status]}</span>
//                 <span className="text-sm tabular-nums text-navy/70">{counts.get(status) ?? 0}</span>
//               </li>
//             ))}
//           </ul>
//         </section>

//         <section className="border border-navy/10 bg-white p-6">
//           <div className="flex items-center justify-between">
//             <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Recently updated listings</h2>
//             <Link href="/admin/listings" className="text-sm font-medium text-forest hover:underline">
//               All listings
//             </Link>
//           </div>
//           {listingStats.recent.length === 0 ? (
//             <p className="mt-4 text-sm text-navy/70">No listings yet. Create the first one.</p>
//           ) : (
//             <ul className="mt-4 space-y-3">
//               {listingStats.recent.map((listing) => (
//                 <li key={listing.id} className="flex items-center justify-between gap-3 border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
//                   <div className="min-w-0">
//                     <Link href={`/admin/listings/${listing.id}`} className="block truncate text-sm font-medium hover:text-forest">
//                       {listing.title}
//                     </Link>
//                     <p className="text-xs text-navy/70">
//                       {LISTING_CONDITION_LABELS[listing.condition]}
//                       {" · "}
//                       {formatPrice(listing.price, listing.currency) ?? "On request"}
//                       {listing.published && !listing.archived ? " · Live" : listing.archived ? " · Archived" : " · Draft"}
//                     </p>
//                   </div>
//                   <span className="shrink-0 text-xs text-navy/70">
//                     {listing.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
//                   </span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </section>
//       </div>

//       <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
//         <section className="border border-navy/10 bg-white p-6">
//           <div className="flex items-center justify-between">
//             <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Recently updated projects</h2>
//             <Link href="/admin/projects" className="text-sm font-medium text-forest hover:underline">
//               All projects
//             </Link>
//           </div>
//           {stats.recent.length === 0 ? (
//             <p className="mt-4 text-sm text-navy/70">No projects yet. Create the first one.</p>
//           ) : (
//             <ul className="mt-4 space-y-3">
//               {stats.recent.map((project) => (
//                 <li key={project.id} className="flex items-center justify-between gap-3 border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
//                   <div className="min-w-0">
//                     <Link href={`/admin/projects/${project.id}`} className="block truncate text-sm font-medium hover:text-forest">
//                       {project.title}
//                     </Link>
//                     <p className="text-xs text-navy/70">
//                       {PROJECT_STATUS_LABELS[project.status]}
//                       {project.published && !project.archived ? " · Live" : project.archived ? " · Archived" : " · Draft"}
//                     </p>
//                   </div>
//                   <span className="shrink-0 text-xs text-navy/70">
//                     {project.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
//                   </span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </section>
//       </div>
//     </div>
//   );
// }


import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getAdminStats } from "@/lib/projects";
import { getListingAdminStats } from "@/lib/listings";
import { getInboxStats } from "@/lib/inquiries";
import { formatPrice, LISTING_CONDITION_LABELS } from "@/lib/listing-validation";
import { PROJECT_STATUS_LABELS, PROJECT_STATUSES, type ProjectStatus } from "@/lib/project-validation";

export const metadata: Metadata = { title: "Dashboard" };

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F7BF2]";

function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(11,42,123,0.06)]">
      <p className="text-[15px] text-slate-600">{label}</p>
      <p className="mt-2 text-4xl font-bold tabular-nums text-[#0B2A7B]">{value}</p>
      {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
    </div>
  );
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(11,42,123,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-[#1F7BF2] transition hover:border-[#1F7BF2] ${focus}`}
    >
      {children}
    </Link>
  );
}

function Row({ href, title, meta, date }: { href: string; title: string; meta: string; date: Date }) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <div className="min-w-0">
        <Link href={href} className={`block truncate text-[15px] font-medium text-[#0B2A7B] hover:text-[#1F7BF2] ${focus}`}>
          {title}
        </Link>
        <p className="text-sm text-slate-500">{meta}</p>
      </div>
      <span className="shrink-0 rounded-full bg-[#E8F1FE] px-3 py-1 text-xs font-medium text-[#1F7BF2]">
        {date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
      </span>
    </li>
  );
}

const visibility = (published: boolean, archived: boolean) =>
  published && !archived ? "Live" : archived ? "Archived" : "Draft";

export default async function AdminDashboardPage() {
  const [stats, listingStats, inboxStats] = await Promise.all([
    getAdminStats(),
    getListingAdminStats(),
    getInboxStats(),
  ]);
  const counts = new Map(stats.byStatus.map((row) => [row.status as ProjectStatus, row._count]));
  const maxCount = Math.max(1, ...PROJECT_STATUSES.map((s) => counts.get(s) ?? 0));

  return (
    <div className="text-[#0B2A7B]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight">Dashboard</h1>
          <p className="mt-1 text-lg text-slate-500">Portfolio and marketplace overview.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/listings/new"
            className={`inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-[16px] font-medium text-[#1F7BF2] transition hover:border-[#1F7BF2] ${focus}`}
          >
            New listing
          </Link>
          <Link
            href="/admin/projects/new"
            className={`inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-6 text-[16px] font-semibold text-white transition hover:opacity-95 ${focus}`}
          >
            New project
          </Link>
        </div>
      </div>

      <h2 className="mb-3 mt-10 text-xl font-semibold text-slate-900">Projects</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total projects" value={stats.total} />
        <StatCard label="Live" value={stats.published} hint="Published & visible" />
        <StatCard label="Drafts" value={stats.drafts} hint="Not yet published" />
        <StatCard label="Archived" value={stats.archived} />
        <StatCard label="Featured" value={stats.featured} />
      </div>

      <h2 className="mb-3 mt-10 text-xl font-semibold text-slate-900">Marketplace</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total listings" value={listingStats.total} />
        <StatCard label="Live listings" value={listingStats.published} hint="Published & visible" />
        <StatCard label="Sold" value={listingStats.sold} />
        <StatCard label="Listing drafts" value={listingStats.drafts} hint="Not yet published" />
        <StatCard
          label="Open inquiries"
          value={inboxStats.open}
          hint={inboxStats.newCount > 0 ? `${inboxStats.newCount} new` : inboxStats.open > 0 ? "In progress" : "Inbox is clear"}
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Projects by status">
          <ul className="mt-5 space-y-4">
            {PROJECT_STATUSES.map((status) => {
              const n = counts.get(status) ?? 0;
              return (
                <li key={status}>
                  <div className="flex items-center justify-between text-[15px]">
                    <span className="font-medium">{PROJECT_STATUS_LABELS[status]}</span>
                    <span className="tabular-nums text-slate-500">{n}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[#E8F1FE]" role="presentation">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2]"
                      style={{ width: `${(n / maxCount) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Recently updated listings" action={<PanelLink href="/admin/listings">All listings</PanelLink>}>
          {listingStats.recent.length === 0 ? (
            <p className="mt-5 text-[15px] text-slate-500">No listings yet. Create the first one.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {listingStats.recent.map((listing) => (
                <Row
                  key={listing.id}
                  href={`/admin/listings/${listing.id}`}
                  title={listing.title}
                  meta={`${LISTING_CONDITION_LABELS[listing.condition]} · ${
                    formatPrice(listing.price, listing.currency) ?? "On request"
                  } · ${visibility(listing.published, listing.archived)}`}
                  date={listing.updatedAt}
                />
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Recently updated projects" action={<PanelLink href="/admin/projects">All projects</PanelLink>}>
          {stats.recent.length === 0 ? (
            <p className="mt-5 text-[15px] text-slate-500">No projects yet. Create the first one.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {stats.recent.map((project) => (
                <Row
                  key={project.id}
                  href={`/admin/projects/${project.id}`}
                  title={project.title}
                  meta={`${PROJECT_STATUS_LABELS[project.status]} · ${visibility(project.published, project.archived)}`}
                  date={project.updatedAt}
                />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}