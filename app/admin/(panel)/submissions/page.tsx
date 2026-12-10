import type { Metadata } from "next";
import Link from "next/link";
import { SubmissionStatusChip } from "@/components/admin/SubmissionStatusChip";
import { requireStaff } from "@/lib/admin-auth";
import {
  getSubmissionStats,
  listSubmissions,
  type SubmissionListItem,
} from "@/lib/submissions";
import {
  parseSubmissionFilters,
  SUBMISSION_STATUS_LABELS,
  type SubmissionStatus,
} from "@/lib/seller-validation";

export const metadata: Metadata = { title: "Submissions" };

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function SubmissionRow({ item }: { item: SubmissionListItem }) {
  return (
    <article className="border border-navy/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <SubmissionStatusChip status={item.status} />
            <span className="font-mono text-xs font-semibold tracking-widest text-navy/60">{item.reference}</span>
            <span className="font-medium text-navy">{item.name}</span>
            <a
              href={`mailto:${item.email}?subject=${encodeURIComponent(`Submission ${item.reference}`)}`}
              className="text-sm text-navy/70 underline-offset-2 hover:underline"
            >
              {item.email}
            </a>
          </div>
          <p className="mt-1 text-sm text-navy/80">
            <span className="font-medium text-navy">{item.title}</span>
            {" · "}
            {item.category}
            {item._count.documents > 0 ? ` · ${item._count.documents} document${item._count.documents === 1 ? "" : "s"}` : ""}
          </p>
          {item.listing ? (
            <p className="mt-1 text-xs text-navy/70">
              Converted to{" "}
              <Link href={`/admin/listings/${item.listing.id}`} className="text-forest underline-offset-2 hover:underline">
                {item.listing.published ? "a live listing" : "a draft listing"}
              </Link>
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-xs text-navy/70">{formatDate(item.createdAt)}</span>
          <Link
            href={`/admin/submissions/${item.id}`}
            className="inline-flex text-sm font-medium text-forest underline-offset-4 hover:underline"
          >
            Open →
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const filters = parseSubmissionFilters(await searchParams);
  const [submissions, stats] = await Promise.all([
    listSubmissions(filters),
    getSubmissionStats(),
  ]);

  const total = Object.values(stats).reduce((sum, n) => sum + n, 0);
  const selectCls =
    "h-11 border border-navy/20 bg-white px-3 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Seller submissions</h1>
          <p className="mt-1 text-sm text-navy/70">
            {total} {total === 1 ? "submission" : "submissions"} in total
            {stats.RECEIVED > 0 ? (
              <span className="ml-1 font-medium text-forest">· {stats.RECEIVED} new</span>
            ) : null}
            {stats.UNDER_REVIEW > 0 ? <span className="ml-1 text-navy/70">· {stats.UNDER_REVIEW} in review</span> : null}.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex flex-wrap gap-2">
            {(Object.keys(SUBMISSION_STATUS_LABELS) as SubmissionStatus[]).map((status) => (
              <span key={status} className="text-navy/70">
                {SUBMISSION_STATUS_LABELS[status]}{" "}
                <span className="font-semibold text-navy">{stats[status]}</span>
              </span>
            ))}
          </span>
          <Link href="/admin/inquiries" className="font-medium text-navy/70 underline-offset-4 hover:underline">
            Inquiries
          </Link>
        </div>
      </div>

      <form
        method="get"
        action="/admin/submissions"
        className="mt-6 flex flex-wrap items-end gap-3 border border-navy/10 bg-white p-4"
      >
        <label className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Status
          <select name="status" defaultValue={filters.status ?? ""} className={`${selectCls} mt-1 block w-48`}>
            <option value="">All statuses</option>
            {(Object.keys(SUBMISSION_STATUS_LABELS) as SubmissionStatus[]).map((status) => (
              <option key={status} value={status}>
                {SUBMISSION_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          Apply
        </button>
        {filters.status ? (
          <Link
            href="/admin/submissions"
            className="inline-flex h-11 items-center justify-center px-2 text-sm font-medium text-navy/70 underline-offset-4 hover:underline"
          >
            Clear
          </Link>
        ) : null}
      </form>

      {submissions.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">
            {filters.status ? "No submissions match this filter." : "No submissions yet."}
          </p>
          <p className="mt-2 text-sm text-navy/70">
            {filters.status
              ? "Try clearing the filter above."
              : "Projects submitted from the public sell page will appear here."}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {submissions.map((item) => (
            <SubmissionRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
