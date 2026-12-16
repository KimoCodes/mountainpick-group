import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { listRequestsForUser } from "@/lib/service-requests";
import { SERVICE_REQUEST_STATUS_LABELS } from "@/lib/service-request-validation";
import { PROPOSAL_STATUS_LABELS } from "@/lib/proposal-validation";
import { ENGAGEMENT_STATUS_LABELS } from "@/lib/engagement-validation";
import { RequestStatusChip, ProposalStatusChip, EngagementStatusChip } from "@/components/requests/StatusChips";

export const metadata: Metadata = { title: "Service requests" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function ServiceRequestsPage() {
  const session = await requireUser();
  const requests = await listRequestsForUser(session.user.id);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Service requests</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Submit custom development requests, respond to proposals and follow the work — milestones,
            invoices, documents and messages all live on each request.
          </p>
        </div>
        <Link
          href="/dashboard/requests/new"
          className="inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          New request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No requests yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy/70">
            Tell us what you want built. We review every request and come back with a proposal — you can
            accept it from here and follow the progress.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard/requests/new"
              className="inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Submit your first request
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-7 text-[0.95rem] font-medium text-navy transition-colors hover:border-forest hover:text-forest"
            >
              See past projects
            </Link>
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {requests.map((r) => (
            <li key={r.id}>
              <Link
                href={`/dashboard/requests/${r.id}`}
                className="block border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-widest text-navy/60">{r.reference}</p>
                    <h2 className="mt-1 truncate text-lg font-semibold">{r.title}</h2>
                    <p className="mt-1 text-sm text-navy/60">
                      {r.category} · Submitted {dateFormat.format(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <RequestStatusChip status={r.status} />
                    {r.proposal ? <ProposalStatusChip status={r.proposal.status} /> : null}
                    {r.engagement ? <EngagementStatusChip status={r.engagement.status} /> : null}
                    {r.unreadFromStaff > 0 ? (
                      <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-navy">
                        {r.unreadFromStaff} new message{r.unreadFromStaff === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </div>
                </div>

                {(r.proposal || r.engagement) && (
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-navy/10 pt-3 text-sm text-navy/70">
                    {r.proposal ? (
                      <span>
                        Proposal: {PROPOSAL_STATUS_LABELS[r.proposal.status]}
                      </span>
                    ) : null}
                    {r.engagement ? (
                      <span>
                        Engagement: {ENGAGEMENT_STATUS_LABELS[r.engagement.status]}
                        {r.engagement.total > 0
                          ? ` — ${r.engagement.completed}/${r.engagement.total} milestones completed`
                          : " — no milestones yet"}
                      </span>
                    ) : null}
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-8 text-sm text-navy/60">
        Statuses: {Object.values(SERVICE_REQUEST_STATUS_LABELS).join(" · ")}.
      </p>
    </>
  );
}
