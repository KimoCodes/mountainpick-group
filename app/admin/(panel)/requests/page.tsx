import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import { getAdminRequestStats, listAdminRequests } from "@/lib/service-requests";
import {
  SERVICE_REQUEST_STATUSES,
  SERVICE_REQUEST_STATUS_LABELS,
  hasActiveRequestFilters,
  parseRequestFilters,
  requestFilterQuery,
} from "@/lib/service-request-validation";
import { PROPOSAL_STATUS_LABELS } from "@/lib/proposal-validation";
import { ENGAGEMENT_STATUS_LABELS } from "@/lib/engagement-validation";
import { RequestStatusChip, ProposalStatusChip, EngagementStatusChip } from "@/components/requests/StatusChips";

export const metadata: Metadata = { title: "Requests" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const filters = parseRequestFilters(await searchParams);
  const [requests, stats] = await Promise.all([listAdminRequests(filters), getAdminRequestStats()]);

  const statCards = [
    { label: "Total requests", value: stats.total },
    { label: "Awaiting review", value: stats.submitted },
    { label: "In review", value: stats.inReview },
    { label: "Proposals pending", value: stats.proposed },
    { label: "Active engagements", value: stats.activeEngagements },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Service requests</h1>
          <p className="mt-1 text-sm text-navy/70">Custom development intake — review, propose and manage engagements.</p>
        </div>
        <Link href="/start-a-project" className="text-sm font-medium text-forest underline-offset-4 hover:underline">
          Public request form →
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((s) => (
          <div key={s.label} className="border border-navy/10 bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy/60">{s.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-4 border border-navy/10 bg-white p-4">
        <div className="min-w-40">
          <label htmlFor="status" className={labelCls}>Status</label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={`${inputCls} mt-1`}>
            <option value="">All statuses</option>
            {SERVICE_REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>{SERVICE_REQUEST_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className={labelCls}>Search</label>
          <input id="q" name="q" type="search" defaultValue={filters.q} placeholder="Title, name, email, reference…" className={`${inputCls} mt-1`} />
        </div>
        <button type="submit" className="inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700">
          Filter
        </button>
        {hasActiveRequestFilters(filters) ? (
          <Link href="/admin/requests" className="inline-flex h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest">
            Clear
          </Link>
        ) : null}
      </form>

      {requests.length === 0 ? (
        <div className="mt-6 border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
          No requests match this filter.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {requests.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/requests/${r.id}`}
                className="block border border-navy/10 bg-white p-4 transition-colors hover:border-forest"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-widest text-navy/55">{r.reference}</p>
                    <h2 className="mt-0.5 truncate text-base font-semibold">{r.title}</h2>
                    <p className="mt-1 text-sm text-navy/65">
                      {r.name} · {r.email} · {r.category}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {r.unreadFromClient > 0 ? (
                      <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-navy">
                        {r.unreadFromClient} unread
                      </span>
                    ) : null}
                    <RequestStatusChip status={r.status} />
                    {r.proposal ? <ProposalStatusChip status={r.proposal.status} /> : null}
                    {r.engagement ? <EngagementStatusChip status={r.engagement.status} /> : null}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-navy/10 pt-2 text-xs text-navy/60">
                  <span>Submitted {dateFormat.format(r.createdAt)}</span>
                  <span>Source: {r.source}</span>
                  {r.proposal ? <span>Proposal: {PROPOSAL_STATUS_LABELS[r.proposal.status]}</span> : null}
                  {r.engagement ? (
                    <span>
                      {ENGAGEMENT_STATUS_LABELS[r.engagement.status]}
                      {r.engagement.total > 0 ? ` — ${r.engagement.completed}/${r.engagement.total} milestones` : ""}
                    </span>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-navy/50">Filters: {requestFilterQuery(filters) || "(none)"}</p>
    </div>
  );
}
