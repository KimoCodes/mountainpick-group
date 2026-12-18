import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteInquiryButton } from "@/components/admin/DeleteInquiryButton";
import { InquiryReplyForm } from "@/components/admin/InquiryReplyForm";
import {
  FollowUpMarker,
  formatDate,
  formatTime,
  ReadButton,
  StatusChip,
  toDateInputValue,
  TypeChip,
} from "@/components/admin/InquiryChips";
import { requireStaff } from "@/lib/admin-auth";
import { getInboxInquiry, listStaffMembers } from "@/lib/inquiries";
import {
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  isInquiryType,
  type InquiryStatus,
} from "@/lib/inquiry-workflow";
import { addInquiryNote, assignInquiry, setFollowUp, setInquiryStatus } from "../../actions";

export const metadata: Metadata = { title: "Inquiry" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700";

export default async function InquiryDetailPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const session = await requireStaff();
  const { type: typeRaw, id } = await params;
  if (!isInquiryType(typeRaw) || !id) notFound();

  const [inquiry, staff] = await Promise.all([getInboxInquiry(typeRaw, id), listStaffMembers()]);
  if (!inquiry) notFound();

  const backHref = "/admin/inquiries";
  const subject =
    inquiry.type === "listing" ? `Re: ${inquiry.listing.title}` : inquiry.subject;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={backHref} className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          ← Back to inbox
        </Link>
        <div className="flex items-center gap-2">
          <ReadButton id={inquiry.id} type={inquiry.type} read={inquiry.read} />
          <DeleteInquiryButton id={inquiry.id} type={inquiry.type} name={inquiry.name} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <TypeChip type={inquiry.type} />
        <StatusChip status={inquiry.status} />
        <h1 className="text-2xl font-semibold">{inquiry.name}</h1>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy/70">
        <a href={`mailto:${inquiry.email}?subject=${encodeURIComponent(subject)}`} className="underline-offset-2 hover:underline">
          {inquiry.email}
        </a>
        {inquiry.type === "listing" && inquiry.phone ? (
          <a href={`tel:${inquiry.phone}`} className="underline-offset-2 hover:underline">
            {inquiry.phone}
          </a>
        ) : null}
        <span>
          {formatDate(inquiry.createdAt)} · {formatTime(inquiry.createdAt)}
        </span>
        {inquiry.assignedTo ? (
          <span>
            Assigned to <span className="font-medium text-navy">{inquiry.assignedTo.name}</span>
          </span>
        ) : (
          <span>Unassigned</span>
        )}
        {inquiry.followUpAt ? <FollowUpMarker date={inquiry.followUpAt} /> : null}
      </div>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">
          {inquiry.type === "listing" ? "Inquiry" : `${inquiry.category}`}
        </h2>
        {inquiry.type === "listing" ? (
          <p className="mt-2 text-sm text-navy/70">
            Re:{" "}
            <Link href={`/admin/listings/${inquiry.listingId}`} className="font-medium text-forest underline-offset-2 hover:underline">
              {inquiry.listing.title}
            </Link>
          </p>
        ) : (
          <p className="mt-2 text-sm text-navy/70">
            <span className="font-medium text-navy">{inquiry.subject}</span>
            {inquiry.organisation ? ` · ${inquiry.organisation}` : ""}
            {inquiry.projectSlug ? (
              <>
                {" · Project: "}
                <Link href={`/projects/${inquiry.projectSlug}`} className="text-forest underline-offset-2 hover:underline">
                  {inquiry.projectSlug}
                </Link>
              </>
            ) : null}
          </p>
        )}
        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{inquiry.message}</p>
      </section>

      {session.user.role === "admin" ? (
        <section className="mt-6 border border-navy/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Email reply</h2>
          <p className="mt-2 text-sm text-navy/70">
            Reply directly to {inquiry.name} at {inquiry.email}. This does not require an account.
          </p>
          <InquiryReplyForm
            inquiryId={inquiry.id}
            inquiryType={inquiry.type}
            subject={subject}
            defaultChannel={inquiry.userId ? "BOTH" : "EMAIL"}
          />
        </section>
      ) : null}

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Workflow</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <form action={setInquiryStatus}>
            <input type="hidden" name="id" value={inquiry.id} />
            <input type="hidden" name="type" value={inquiry.type} />
            <label htmlFor="status" className={labelCls}>
              Status
            </label>
            <select id="status" name="status" defaultValue={inquiry.status} className={inputCls}>
              {INQUIRY_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {INQUIRY_STATUS_LABELS[status as InquiryStatus]}
                </option>
              ))}
            </select>
            <button type="submit" className={`${primaryBtn} mt-3`}>
              Save status
            </button>
          </form>

          <form action={assignInquiry}>
            <input type="hidden" name="id" value={inquiry.id} />
            <input type="hidden" name="type" value={inquiry.type} />
            <label htmlFor="assigneeId" className={labelCls}>
              Assignee
            </label>
            <select id="assigneeId" name="assigneeId" defaultValue={inquiry.assignedToId ?? ""} className={inputCls}>
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
            <button type="submit" className={`${primaryBtn} mt-3`}>
              Save assignee
            </button>
          </form>

          <form action={setFollowUp}>
            <input type="hidden" name="id" value={inquiry.id} />
            <input type="hidden" name="type" value={inquiry.type} />
            <label htmlFor="followUpAt" className={labelCls}>
              Follow-up date
            </label>
            <input
              id="followUpAt"
              type="date"
              name="followUpAt"
              defaultValue={inquiry.followUpAt ? toDateInputValue(inquiry.followUpAt) : ""}
              className={inputCls}
            />
            <button type="submit" className={`${primaryBtn} mt-3`}>
              Save follow-up
            </button>
          </form>
        </div>
        <p className="mt-3 text-xs text-navy/70">Leave the follow-up date empty and save to clear it.</p>
      </section>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">
          Notes ({inquiry.notes.length})
        </h2>
        {inquiry.notes.length === 0 ? (
          <p className="mt-3 text-sm text-navy/70">No internal notes yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {inquiry.notes.map((note) => (
              <li key={note.id} className="border-l-2 border-gold pl-4">
                <p className="text-xs text-navy/70">
                  <span className="font-medium text-navy">{note.author?.name ?? "Staff"}</span>
                  {" · "}
                  {formatDate(note.createdAt)} · {formatTime(note.createdAt)}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{note.body}</p>
              </li>
            ))}
          </ul>
        )}

        <form action={addInquiryNote} className="mt-6">
          <input type="hidden" name="id" value={inquiry.id} />
          <input type="hidden" name="type" value={inquiry.type} />
          <label htmlFor="noteBody" className={labelCls}>
            Add a note
          </label>
          <textarea
            id="noteBody"
            name="body"
            rows={3}
            required
            minLength={2}
            maxLength={2000}
            placeholder="Internal note — not visible to the inquirer."
            className={`${inputCls} resize-y`}
          />
          <button type="submit" className={`${primaryBtn} mt-3`}>
            Add note
          </button>
        </form>
      </section>
    </div>
  );
}
