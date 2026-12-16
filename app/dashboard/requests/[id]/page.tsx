import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/admin-auth";
import { getRequestForUser } from "@/lib/service-requests";
import { formatPrice } from "@/lib/listing-validation";
import { SERVICE_REQUEST_STATUS_LABELS } from "@/lib/service-request-validation";
import { PROPOSAL_STATUS_LABELS } from "@/lib/proposal-validation";
import {
  RequestStatusChip,
  ProposalStatusChip,
  EngagementStatusChip,
  MilestoneStatusChip,
  InvoiceStatusChip,
} from "@/components/requests/StatusChips";
import { ProposalRespondButtons } from "@/components/requests/ProposalRespondButtons";
import { MessageThread } from "@/components/requests/MessageThread";
import { MessageReadMarker } from "@/components/requests/MessageReadMarker";

export const metadata: Metadata = { title: "Request" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-semibold">{children}</h2>;
}

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser();
  const request = await getRequestForUser(session.user.id, id);
  if (!request) notFound();

  const latestProposal = request.proposals[0] ?? null;
  const pendingProposal =
    request.status === "PROPOSED" && latestProposal?.status === "SENT" ? latestProposal : null;
  const engagement = request.engagement;
  const totalMilestones = engagement?.milestones.length ?? 0;
  const completedMilestones = engagement?.milestones.filter((m) => m.status === "COMPLETED").length ?? 0;
  const pct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  return (
    <>
      <div className="mb-8">
        <Link href="/dashboard/requests" className="text-sm font-medium text-forest hover:underline">
          ← All requests
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-widest text-navy/60">{request.reference}</p>
            <h1 className="mt-1 text-3xl font-semibold">{request.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RequestStatusChip status={request.status} />
              {engagement ? <EngagementStatusChip status={engagement.status} /> : null}
              <span className="text-sm text-navy/60">
                {SERVICE_REQUEST_STATUS_LABELS[request.status]} · Submitted {dateFormat.format(request.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-12">
          {/* The request itself */}
          <section>
            <SectionTitle>What you asked for</SectionTitle>
            <div className="mt-4 whitespace-pre-wrap leading-relaxed text-navy/85">{request.description}</div>
          </section>

          {/* Proposal */}
          <section>
            <SectionTitle>Proposal</SectionTitle>
            {request.proposals.length === 0 ? (
              <div className="mt-4 border border-dashed border-navy/20 bg-ivory p-5 text-sm text-navy/70">
                No proposal yet. Our team is reviewing your request — you will get a notification as soon
                as a proposal is sent.
              </div>
            ) : (
              <div className="mt-4 space-y-6">
                {pendingProposal ? (
                  <div className="border-l-4 border-gold bg-ivory-200 px-5 py-4 text-sm">
                    This proposal is waiting for your response. Accepting starts the engagement; declining
                    lets us send a revised one.
                  </div>
                ) : null}
                {request.proposals.map((p) => (
                  <article key={p.id} className="border border-navy/10 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <ProposalStatusChip status={p.status} />
                      <p className="text-sm text-navy/60">
                        Sent {dateFormat.format(p.createdAt)}
                        {p.respondedAt ? ` · Responded ${dateFormat.format(p.respondedAt)}` : ""}
                      </p>
                    </div>
                    <p className="mt-3 text-2xl font-semibold">{formatPrice(p.amount, p.currency) ?? "—"}</p>
                    {p.validUntil ? (
                      <p className="mt-1 text-sm text-navy/60">Valid until {dateFormat.format(p.validUntil)}</p>
                    ) : null}
                    <div className="mt-4 whitespace-pre-wrap leading-relaxed text-navy/85">{p.summary}</div>
                    {p.notes ? (
                      <div className="mt-4 border-t border-navy/10 pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-navy/60">Terms & notes</p>
                        <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{p.notes}</div>
                      </div>
                    ) : null}
                    <p className="mt-4 text-xs text-navy/50">
                      {PROPOSAL_STATUS_LABELS[p.status]}
                      {p.createdByName ? ` · Prepared by ${p.createdByName}` : ""}
                    </p>
                    {pendingProposal && p.id === pendingProposal.id ? (
                      <ProposalRespondButtons requestId={request.id} proposalId={p.id} />
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Engagement: milestones, invoices, documents */}
          <section>
            <SectionTitle>Project progress</SectionTitle>
            {!engagement ? (
              <div className="mt-4 border border-dashed border-navy/20 bg-ivory p-5 text-sm text-navy/70">
                No engagement yet. Once you accept a proposal, milestones, invoices and documents for the
                work appear here.
              </div>
            ) : (
              <div className="mt-4 space-y-10">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium">
                      {completedMilestones} of {totalMilestones} milestone{totalMilestones === 1 ? "" : "s"} completed
                    </p>
                    <p className="text-sm text-navy/60">
                      Started {dateFormat.format(engagement.startedAt)}
                      {engagement.completedAt ? ` · Finished ${dateFormat.format(engagement.completedAt)}` : ""}
                    </p>
                  </div>
                  <div className="mt-3 h-2.5 w-full bg-navy/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full bg-forest transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Milestones</h3>
                  {engagement.milestones.length === 0 ? (
                    <p className="mt-3 text-sm text-navy/70">No milestones have been added yet.</p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {engagement.milestones.map((m) => (
                        <li key={m.id} className="border border-navy/10 bg-white p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-medium">{m.title}</p>
                            <MilestoneStatusChip status={m.status} />
                          </div>
                          {m.description ? (
                            <p className="mt-2 text-sm leading-relaxed text-navy/75">{m.description}</p>
                          ) : null}
                          <p className="mt-2 text-xs text-navy/55">
                            {m.dueDate ? `Due ${dateFormat.format(m.dueDate)}` : "No due date"}
                            {m.completedAt ? ` · Completed ${dateFormat.format(m.completedAt)}` : ""}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Invoices</h3>
                  {engagement.invoices.length === 0 ? (
                    <p className="mt-3 text-sm text-navy/70">No invoices recorded yet.</p>
                  ) : (
                    <div className="mt-3 overflow-x-auto border border-navy/10 bg-white">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-navy/10 text-xs uppercase tracking-wide text-navy/60">
                          <tr>
                            <th className="px-4 py-3">Number</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Issued</th>
                            <th className="px-4 py-3">Due</th>
                          </tr>
                        </thead>
                        <tbody>
                          {engagement.invoices.map((inv) => (
                            <tr key={inv.id} className="border-b border-navy/5 last:border-0">
                              <td className="px-4 py-3 font-mono text-xs tracking-wide">
                                {inv.number}
                                {inv.description ? (
                                  <span className="mt-0.5 block font-sans text-xs font-normal text-navy/60">{inv.description}</span>
                                ) : null}
                              </td>
                              <td className="px-4 py-3 font-medium">{formatPrice(inv.amount, inv.currency) ?? "—"}</td>
                              <td className="px-4 py-3"><InvoiceStatusChip status={inv.status} /></td>
                              <td className="px-4 py-3 text-navy/70">{dateFormat.format(inv.issuedAt)}</td>
                              <td className="px-4 py-3 text-navy/70">
                                {inv.dueAt ? dateFormat.format(inv.dueAt) : "—"}
                                {inv.paidAt ? (
                                  <span className="mt-0.5 block text-xs text-forest">Paid {dateFormat.format(inv.paidAt)}</span>
                                ) : null}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-2 text-xs text-navy/55">
                    Invoice records only — payment is settled directly with Tensorafrica.
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Documents & contracts</h3>
                  {engagement.documents.length === 0 ? (
                    <p className="mt-3 text-sm text-navy/70">No documents shared yet.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {engagement.documents.map((d) => (
                        <li key={d.id} className="border border-navy/10 bg-white">
                          <a
                            href={d.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:text-forest"
                          >
                            <span className="font-medium">{d.title}</span>
                            <span className="text-xs text-navy/55">
                              {d.fileType ? `${d.fileType.toUpperCase()} · ` : ""}
                              {dateFormat.format(d.createdAt)}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Messages */}
          <section>
            <SectionTitle>Messages</SectionTitle>
            <div className="mt-4">
              <MessageThread requestId={request.id} messages={request.messages} />
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-navy/10 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Request details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Category</dt>
                <dd className="text-right font-medium">{request.category}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Budget</dt>
                <dd className="text-right font-medium">{request.budget || "Not specified"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Timeline</dt>
                <dd className="text-right font-medium">{request.timeline || "Not specified"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Submitted</dt>
                <dd className="text-right font-medium">{dateFormat.format(request.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Source</dt>
                <dd className="text-right font-medium capitalize">{request.source}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-navy/10 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Contact on this request</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-navy/60">Name</dt>
                <dd className="mt-0.5 font-medium">{request.name}</dd>
              </div>
              <div>
                <dt className="text-navy/60">Email</dt>
                <dd className="mt-0.5">
                  <a href={`mailto:${request.email}`} className="font-medium text-forest hover:underline">
                    {request.email}
                  </a>
                </dd>
              </div>
              {request.organisation ? (
                <div>
                  <dt className="text-navy/60">Organisation</dt>
                  <dd className="mt-0.5 font-medium">{request.organisation}</dd>
                </div>
              ) : null}
              {request.phone ? (
                <div>
                  <dt className="text-navy/60">Phone</dt>
                  <dd className="mt-0.5 font-medium">{request.phone}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="border border-navy/10 bg-ivory p-5 text-sm leading-relaxed text-navy/75">
            <p className="font-medium text-navy">Need to change something?</p>
            <p className="mt-2">
              Reply in the message thread above — the Tensorafrica team sees it immediately. For
              structural changes to scope, we will send an updated proposal.
            </p>
          </div>
        </aside>
      </div>

      <MessageReadMarker requestId={request.id} side="client" />
    </>
  );
}
