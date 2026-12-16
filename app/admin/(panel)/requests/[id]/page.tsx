import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin-auth";
import { getAdminRequest } from "@/lib/service-requests";
import { formatPrice } from "@/lib/listing-validation";
import {
  STAFF_SETTABLE_REQUEST_STATUSES,
  SERVICE_REQUEST_STATUS_LABELS,
} from "@/lib/service-request-validation";
import { canSendProposal, PROPOSAL_STATUS_LABELS } from "@/lib/proposal-validation";
import {
  ENGAGEMENT_STATUSES,
  ENGAGEMENT_STATUS_LABELS,
  MILESTONE_STATUSES,
  MILESTONE_STATUS_LABELS,
  INVOICE_STATUSES,
  INVOICE_STATUS_LABELS,
  canDeleteInvoice,
} from "@/lib/engagement-validation";
import {
  RequestStatusChip,
  ProposalStatusChip,
  EngagementStatusChip,
  MilestoneStatusChip,
  InvoiceStatusChip,
} from "@/components/requests/StatusChips";
import { ProposalForm } from "@/components/requests/ProposalForm";
import { MilestoneForm } from "@/components/requests/MilestoneForm";
import { InvoiceForm } from "@/components/requests/InvoiceForm";
import { StaffMessageForm } from "@/components/requests/StaffMessageForm";
import { UploadDocumentForm } from "@/components/requests/UploadDocumentForm";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import { MessageReadMarker } from "@/components/requests/MessageReadMarker";
import {
  deleteDocument,
  deleteInvoice,
  deleteMilestone,
  setEngagementStatus,
  setInvoiceStatus,
  setMilestoneStatus,
  setRequestStatus,
  withdrawProposal,
} from "../actions";

export const metadata: Metadata = { title: "Request" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700";
const dangerBtn =
  "inline-flex h-9 items-center justify-center border border-red-700/40 px-4 text-xs font-medium text-red-800 transition-colors hover:bg-red-700/10";
const smallBtn =
  "inline-flex h-9 items-center justify-center border border-navy/25 px-4 text-xs font-medium text-navy transition-colors hover:border-forest hover:text-forest";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-navy/10 bg-white p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">{title}</h2>
      {children}
    </section>
  );
}

export default async function AdminRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff();
  const request = id ? await getAdminRequest(id) : null;
  if (!request) notFound();

  const latest = request.proposals[0] ?? null;
  const pendingProposal = latest && latest.status === "SENT" ? latest : null;
  const hasSentProposal = request.proposals.some((p) => p.status === "SENT");
  const showStatusForm = !request.engagement && !hasSentProposal;
  const engagement = request.engagement;
  const totalMilestones = engagement?.milestones.length ?? 0;
  const completedMilestones = engagement?.milestones.filter((m) => m.status === "COMPLETED").length ?? 0;

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/requests" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
        ← Back to requests
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-widest text-navy/55">{request.reference}</p>
          <h1 className="mt-1 text-3xl font-semibold">{request.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <RequestStatusChip status={request.status} />
            {engagement ? <EngagementStatusChip status={engagement.status} /> : null}
            <span className="text-sm text-navy/60">
              {SERVICE_REQUEST_STATUS_LABELS[request.status]} · {request.source} · {dateFormat.format(request.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Panel title="The request">
            <p className="mt-3 text-sm text-navy/60">
              {request.category}
              {request.budget ? ` · Budget: ${request.budget}` : ""}
              {request.timeline ? ` · Timeline: ${request.timeline}` : ""}
            </p>
            <div className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-navy/85">{request.description}</div>
          </Panel>

          <Panel title="Workflow">
            {showStatusForm ? (
              <>
                <form action={setRequestStatus} className="mt-4 flex flex-wrap items-end gap-4">
                  <input type="hidden" name="id" value={request.id} />
                  <div className="min-w-44">
                    <label htmlFor="req-status" className={labelCls}>Status</label>
                    <select
                      id="req-status"
                      name="status"
                      defaultValue={(STAFF_SETTABLE_REQUEST_STATUSES as readonly string[]).includes(request.status) ? request.status : "IN_REVIEW"}
                      className={`${inputCls} mt-1`}
                    >
                      {STAFF_SETTABLE_REQUEST_STATUSES.map((s) => (
                        <option key={s} value={s}>{SERVICE_REQUEST_STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className={primaryBtn}>Save status</button>
                </form>
                <p className="mt-3 text-xs text-navy/70">
                  Proposal and acceptance states change through the proposal flow, not this control.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-navy/70">
                {request.engagement
                  ? "This request has an active engagement — its lifecycle is managed by the engagement."
                  : "A proposal is awaiting the client's response — withdraw it to manage the status directly."}
              </p>
            )}
          </Panel>

          <Panel title="Proposal">
            {request.proposals.length === 0 && !canSendProposal(request.status, false) ? (
              <p className="mt-3 text-sm text-navy/70">No proposal can be sent for this request right now.</p>
            ) : null}

            {pendingProposal ? (
              <div className="mt-4 border border-gold/60 bg-ivory-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <ProposalStatusChip status={pendingProposal.status} />
                  <span className="text-xs text-navy/60">Sent {dateTimeFormat.format(pendingProposal.createdAt)}</span>
                </div>
                <p className="mt-3 text-2xl font-semibold">{formatPrice(pendingProposal.amount, pendingProposal.currency) ?? "—"}</p>
                {pendingProposal.validUntil ? (
                  <p className="mt-1 text-sm text-navy/60">Valid until {dateFormat.format(pendingProposal.validUntil)}</p>
                ) : null}
                <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/85">{pendingProposal.summary}</div>
                {pendingProposal.notes ? (
                  <div className="mt-3 whitespace-pre-wrap border-t border-navy/10 pt-3 text-sm text-navy/75">{pendingProposal.notes}</div>
                ) : null}
                <div className="mt-4">
                  <ConfirmFormButton
                    action={withdrawProposal}
                    confirmMessage="Withdraw this proposal? The client is notified and the request returns to in review."
                    fields={{ proposalId: pendingProposal.id }}
                    className={dangerBtn}
                  >
                    Withdraw proposal
                  </ConfirmFormButton>
                </div>
              </div>
            ) : null}

            {request.proposals.filter((p) => p.status !== "SENT").length > 0 ? (
              <ul className="mt-4 space-y-3">
                {request.proposals
                  .filter((p) => p.status !== "SENT")
                  .map((p) => (
                    <li key={p.id} className="border border-navy/10 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <ProposalStatusChip status={p.status} />
                        <span className="text-xs text-navy/55">
                          {PROPOSAL_STATUS_LABELS[p.status]} · {p.respondedAt ? dateTimeFormat.format(p.respondedAt) : dateTimeFormat.format(p.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 font-semibold">{formatPrice(p.amount, p.currency) ?? "—"}</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-navy/75">{p.summary}</p>
                      {p.createdByName ? (
                        <p className="mt-2 text-xs text-navy/50">Prepared by {p.createdByName}</p>
                      ) : null}
                    </li>
                  ))}
              </ul>
            ) : null}

            {canSendProposal(request.status, hasSentProposal) ? (
              <div className="mt-6 border-t border-navy/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Send a proposal</h3>
                <ProposalForm requestId={request.id} />
              </div>
            ) : null}
          </Panel>

          {engagement ? (
            <Panel title="Engagement">
              <div className="mt-4 flex flex-wrap items-end gap-4">
                <form action={setEngagementStatus} className="flex items-end gap-3">
                  <input type="hidden" name="engagementId" value={engagement.id} />
                  <div className="min-w-40">
                    <label htmlFor="eng-status" className={labelCls}>Engagement status</label>
                    <select id="eng-status" name="status" defaultValue={engagement.status} className={`${inputCls} mt-1`}>
                      {ENGAGEMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>{ENGAGEMENT_STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className={primaryBtn}>Save</button>
                </form>
                <p className="text-xs text-navy/60">
                  Started {dateFormat.format(engagement.startedAt)}
                  {engagement.completedAt ? ` · Completed ${dateFormat.format(engagement.completedAt)}` : ""} · {completedMilestones}/{totalMilestones} milestones
                </p>
              </div>

              {/* Milestones */}
              <div className="mt-6 border-t border-navy/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Milestones</h3>
                {engagement.milestones.length === 0 ? (
                  <p className="mt-3 text-sm text-navy/70">No milestones yet.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {engagement.milestones.map((m) => (
                      <li key={m.id} className="border border-navy/10 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{m.title}</p>
                              <MilestoneStatusChip status={m.status} />
                            </div>
                            {m.description ? (
                              <p className="mt-1 text-sm text-navy/70">{m.description}</p>
                            ) : null}
                            <p className="mt-1 text-xs text-navy/55">
                              {m.dueDate ? `Due ${dateFormat.format(m.dueDate)}` : "No due date"}
                              {m.completedAt ? ` · Completed ${dateFormat.format(m.completedAt)}` : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <form action={setMilestoneStatus} className="flex items-center gap-2">
                              <input type="hidden" name="milestoneId" value={m.id} />
                              <label htmlFor={`ms-${m.id}`} className="sr-only">Milestone status</label>
                              <select id={`ms-${m.id}`} name="status" defaultValue={m.status} className="h-9 border border-navy/25 bg-white px-2 text-xs text-navy">
                                {MILESTONE_STATUSES.map((s) => (
                                  <option key={s} value={s}>{MILESTONE_STATUS_LABELS[s]}</option>
                                ))}
                              </select>
                              <button type="submit" className={smallBtn}>Update</button>
                            </form>
                            <ConfirmFormButton
                              action={deleteMilestone}
                              confirmMessage={`Delete milestone "${m.title}"?`}
                              fields={{ milestoneId: m.id }}
                              className={dangerBtn}
                            >
                              Delete
                            </ConfirmFormButton>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <MilestoneForm engagementId={engagement.id} />
              </div>

              {/* Invoices */}
              <div className="mt-6 border-t border-navy/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Invoices (records only)</h3>
                {engagement.invoices.length === 0 ? (
                  <p className="mt-3 text-sm text-navy/70">No invoices recorded.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {engagement.invoices.map((inv) => (
                      <li key={inv.id} className="border border-navy/10 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-mono text-sm font-semibold tracking-wide">{inv.number}</p>
                              <InvoiceStatusChip status={inv.status} />
                            </div>
                            <p className="mt-1 font-semibold">{formatPrice(inv.amount, inv.currency) ?? "—"}</p>
                            {inv.description ? <p className="mt-0.5 text-sm text-navy/70">{inv.description}</p> : null}
                            <p className="mt-1 text-xs text-navy/55">
                              Issued {dateFormat.format(inv.issuedAt)}
                              {inv.dueAt ? ` · Due ${dateFormat.format(inv.dueAt)}` : ""}
                              {inv.paidAt ? ` · Paid ${dateFormat.format(inv.paidAt)}` : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <form action={setInvoiceStatus} className="flex items-center gap-2">
                              <input type="hidden" name="invoiceId" value={inv.id} />
                              <label htmlFor={`is-${inv.id}`} className="sr-only">Invoice status</label>
                              <select id={`is-${inv.id}`} name="status" defaultValue={inv.status} className="h-9 border border-navy/25 bg-white px-2 text-xs text-navy">
                                {INVOICE_STATUSES.map((s) => (
                                  <option key={s} value={s}>{INVOICE_STATUS_LABELS[s]}</option>
                                ))}
                              </select>
                              <button type="submit" className={smallBtn}>Update</button>
                            </form>
                            {canDeleteInvoice(inv.status) ? (
                              <ConfirmFormButton
                                action={deleteInvoice}
                                confirmMessage={`Delete draft invoice ${inv.number}?`}
                                fields={{ invoiceId: inv.id }}
                                className={dangerBtn}
                              >
                                Delete
                              </ConfirmFormButton>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <InvoiceForm engagementId={engagement.id} />
              </div>

              {/* Documents */}
              <div className="mt-6 border-t border-navy/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Documents & contracts</h3>
                {engagement.documents.length === 0 ? (
                  <p className="mt-3 text-sm text-navy/70">No documents shared.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {engagement.documents.map((d) => (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 border border-navy/10 px-4 py-3">
                        <div className="min-w-0">
                          <a href={d.url} target="_blank" rel="noopener noreferrer" className="font-medium text-forest hover:underline">
                            {d.title}
                          </a>
                          <p className="text-xs text-navy/55">
                            {d.fileType ? `${d.fileType.toUpperCase()} · ` : ""}
                            {dateFormat.format(d.createdAt)}
                          </p>
                        </div>
                        <ConfirmFormButton
                          action={deleteDocument}
                          confirmMessage={`Remove document "${d.title}"?`}
                          fields={{ documentId: d.id }}
                          className={dangerBtn}
                        >
                          Remove
                        </ConfirmFormButton>
                      </li>
                    ))}
                  </ul>
                )}
                <UploadDocumentForm engagementId={engagement.id} />
              </div>
            </Panel>
          ) : (
            <Panel title="Engagement">
              <p className="mt-3 text-sm text-navy/70">
                No engagement yet — it is created automatically when the client accepts a proposal.
              </p>
            </Panel>
          )}

          <Panel title="Messages">
            <ul className="mt-4 space-y-3">
              {request.messages.length === 0 ? (
                <li className="border border-dashed border-navy/20 bg-ivory p-4 text-sm text-navy/70">
                  No messages yet.
                </li>
              ) : null}
              {request.messages.map((m) => (
                <li
                  key={m.id}
                  className={`max-w-[85%] border px-4 py-3 text-sm leading-relaxed ${m.fromStaff ? "ml-auto border-forest/30 bg-forest/10" : "border-navy/10 bg-ivory"}`}
                >
                  <p className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-navy/60">
                    <span>{m.fromStaff ? `${m.senderName ?? "Tensorafrica"} (staff)` : `${m.senderName ?? "Client"} (client)`}</span>
                    <span className="font-normal normal-case tracking-normal">{dateTimeFormat.format(m.createdAt)}</span>
                  </p>
                  <p className="whitespace-pre-wrap text-navy">{m.body}</p>
                </li>
              ))}
            </ul>
            <StaffMessageForm requestId={request.id} />
          </Panel>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="border border-navy/10 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Request details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Category</dt>
                <dd className="text-right font-medium">{request.category}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Budget</dt>
                <dd className="text-right font-medium">{request.budget || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Timeline</dt>
                <dd className="text-right font-medium">{request.timeline || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Source</dt>
                <dd className="text-right font-medium capitalize">{request.source}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Submitted</dt>
                <dd className="text-right font-medium">{dateFormat.format(request.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/60">Last update</dt>
                <dd className="text-right font-medium">{dateFormat.format(request.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-navy/10 bg-white p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Client</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-navy/60">Name</dt>
                <dd className="mt-0.5 font-medium">{request.name}</dd>
              </div>
              <div>
                <dt className="text-navy/60">Email</dt>
                <dd className="mt-0.5">
                  <a href={`mailto:${request.email}`} className="font-medium text-forest hover:underline">{request.email}</a>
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
        </aside>
      </div>

      <MessageReadMarker requestId={request.id} side="staff" />
    </div>
  );
}
