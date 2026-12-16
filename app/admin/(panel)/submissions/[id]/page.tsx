import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConvertToListingButton } from "@/components/admin/ConvertToListingButton";
import { SubmissionStatusChip } from "@/components/admin/SubmissionStatusChip";
import { requireStaff } from "@/lib/admin-auth";
import { getSubmission } from "@/lib/submissions";
import { isListingCategory } from "@/lib/listing-validation";
import { DIRECT_SUBMISSION_STATUSES, SUBMISSION_STATUS_LABELS } from "@/lib/seller-validation";
import { convertToListing, saveSubmissionNote, setSubmissionStatus } from "../actions";

export const metadata: Metadata = { title: "Submission" };

const inputCls =
  "mt-1 block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";
const primaryBtn =
  "inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700";

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function formatDateTime(date: Date): string {
  return `${formatDate(date)} at ${date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

function MetaItem({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div>
      <dt className={labelCls}>{label}</dt>
      <dd className="mt-0.5 text-sm text-navy">{value}</dd>
    </div>
  );
}

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();
  const { id } = await params;
  if (!id) notFound();

  const submission = await getSubmission(id);
  if (!submission) notFound();

  const price = submission.price ? submission.price.toString() : null;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/submissions"
          className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline"
        >
          ← Back to submissions
        </Link>
        <span className="font-mono text-sm font-semibold tracking-widest text-navy/60">{submission.reference}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SubmissionStatusChip status={submission.status} />
        <h1 className="text-2xl font-semibold">{submission.title}</h1>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy/70">
        <span className="font-medium text-navy">{submission.name}</span>
        {submission.organisation ? <span>{submission.organisation}</span> : null}
        <a
          href={`mailto:${submission.email}?subject=${encodeURIComponent(`Submission ${submission.reference}`)}`}
          className="underline-offset-2 hover:underline"
        >
          {submission.email}
        </a>
        {submission.phone ? (
          <a href={`tel:${submission.phone}`} className="underline-offset-2 hover:underline">
            {submission.phone}
          </a>
        ) : null}
        <span>Submitted {formatDateTime(submission.createdAt)}</span>
        {submission.updatedAt.getTime() !== submission.createdAt.getTime() ? (
          <span>Updated {formatDateTime(submission.updatedAt)}</span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span
          className={
            submission.ownershipConfirmed
              ? "inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1 font-medium text-forest"
              : "inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 font-medium text-navy/80"
          }
        >
          {submission.ownershipConfirmed ? "✓ Ownership confirmed" : "Ownership not recorded"}
        </span>
        {submission.ownershipConfirmed && submission.ownershipConfirmedAt ? (
          <span className="text-navy/60">on {formatDateTime(submission.ownershipConfirmedAt)}</span>
        ) : null}
        {submission.user ? (
          <span className="text-navy/70">
            Linked account:{" "}
            <span className="font-medium text-navy">{submission.user.name}</span>{" "}
            <span className="text-navy/60">({submission.user.email})</span>
          </span>
        ) : (
          <span className="text-navy/60">Anonymous submission (not linked to an account)</span>
        )}
      </div>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Submission</h2>
        <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-3">
          <MetaItem label="Category" value={submission.category} />
          <MetaItem label="Condition" value={submission.condition} />
          <MetaItem label="Quantity" value={submission.quantity} />
          <MetaItem label="Location" value={submission.location} />
          <MetaItem label="Price" value={price ? `${price} ${submission.currency}` : null} />
        </dl>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{submission.description}</p>

        {submission.documents.length > 0 ? (
          <div className="mt-5 border-t border-navy/10 pt-4">
            <h3 className={labelCls}>Documents ({submission.documents.length})</h3>
            <ul className="mt-2 space-y-1">
              {submission.documents.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-forest underline-offset-4 hover:underline"
                  >
                    {doc.fileName} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Workflow</h2>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <form action={setSubmissionStatus}>
            <input type="hidden" name="id" value={submission.id} />
            <label htmlFor="status" className={labelCls}>
              Status
            </label>
            <select id="status" name="status" defaultValue={submission.status} className={`${inputCls} w-52`}>
              {DIRECT_SUBMISSION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {SUBMISSION_STATUS_LABELS[status]}
                </option>
              ))}
              {submission.status === "APPROVED" ? (
                <option value="APPROVED">{SUBMISSION_STATUS_LABELS.APPROVED}</option>
              ) : null}
            </select>
            <button type="submit" className={`${primaryBtn} mt-3`}>
              Save status
            </button>
          </form>

          <div>
            <ConvertToListingButton
              action={convertToListing}
              id={submission.id}
              title={submission.title}
              disabled={Boolean(submission.listing) || !isListingCategory(submission.category)}
            />
            <p className="mt-2 text-xs text-navy/70">
              {!isListingCategory(submission.category)
                ? "This submission has a category that is no longer allowed and cannot be converted into a listing."
                : "APPROVED is set automatically by this conversion — the status list only offers the manual states."}
            </p>
          </div>
        </div>

        {submission.listing ? (
          <p className="mt-4 text-sm text-navy/80">
            Converted to{" "}
            <Link
              href={`/admin/listings/${submission.listing.id}`}
              className="font-medium text-forest underline-offset-2 hover:underline"
            >
              {submission.listing.title}
            </Link>{" "}
            ({submission.listing.published ? "live" : "draft — review and publish from Listings"}).
          </p>
        ) : null}
      </section>

      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Internal note</h2>
        <form action={saveSubmissionNote} className="mt-4">
          <input type="hidden" name="id" value={submission.id} />
          <label htmlFor="adminNote" className={labelCls}>
            Note for the team
          </label>
          <textarea
            id="adminNote"
            name="adminNote"
            rows={4}
            maxLength={2000}
            defaultValue={submission.adminNote ?? ""}
            placeholder="Not visible to the seller. Save with an empty box to clear."
            className={`${inputCls} resize-y`}
          />
          <button type="submit" className={`${primaryBtn} mt-3`}>
            Save note
          </button>
        </form>
      </section>
    </div>
  );
}
