import type { Metadata } from "next";
import Link from "next/link";
import { DeleteInquiryButton } from "@/components/admin/DeleteInquiryButton";
import {
  FollowUpMarker,
  formatDate,
  formatTime,
  ListingRef,
  ReadButton,
  StatusChip,
  TypeChip,
} from "@/components/admin/InquiryChips";
import { requireStaff } from "@/lib/admin-auth";
import { getInboxStats, listInboxInquiries, type InboxListItem } from "@/lib/inquiries";
import {
  hasActiveInboxFilters,
  INQUIRY_STATUS_LABELS,
  parseInboxFilters,
  type InquiryStatus,
} from "@/lib/inquiry-workflow";

export const metadata: Metadata = { title: "Inquiries" };

function InquiryCard({ inquiry }: { inquiry: InboxListItem }) {
  const ref =
    inquiry.type === "listing" ? (
      <ListingRef listingId={inquiry.listingId} title={inquiry.listing.title} />
    ) : (
      <p className="mt-1 text-sm text-navy/70">
        <span className="font-medium text-navy">{inquiry.subject}</span>
        {" · "}
        {inquiry.category}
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
    );

  return (
    <article className={`border bg-white p-5 ${inquiry.read ? "border-navy/10" : "border-forest/40"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <TypeChip type={inquiry.type} />
            <StatusChip status={inquiry.status} />
            <span className="font-medium text-navy">{inquiry.name}</span>
            <a
              href={`mailto:${inquiry.email}?subject=${encodeURIComponent(
                `Re: ${inquiry.type === "listing" ? inquiry.listing.title : inquiry.subject}`,
              )}`}
              className="text-sm text-navy/70 underline-offset-2 hover:underline"
            >
              {inquiry.email}
            </a>
            {inquiry.type === "listing" && inquiry.phone ? (
              <a href={`tel:${inquiry.phone}`} className="text-sm text-navy/70 underline-offset-2 hover:underline">
                {inquiry.phone}
              </a>
            ) : null}
          </div>
          {ref}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-navy/70">
            {inquiry.assignedTo ? (
              <span>
                Assigned to <span className="font-medium text-navy">{inquiry.assignedTo.name}</span>
              </span>
            ) : (
              <span>Unassigned</span>
            )}
            {inquiry.followUpAt ? <FollowUpMarker date={inquiry.followUpAt} /> : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-navy/70">
            {formatDate(inquiry.createdAt)}
            {" · "}
            {formatTime(inquiry.createdAt)}
          </span>
          <ReadButton id={inquiry.id} type={inquiry.type} read={inquiry.read} />
          <DeleteInquiryButton id={inquiry.id} type={inquiry.type} name={inquiry.name} />
        </div>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{inquiry.message}</p>
      <Link
        href={`/admin/inquiries/${inquiry.type}/${inquiry.id}`}
        className="mt-3 inline-flex text-sm font-medium text-forest underline-offset-4 hover:underline"
      >
        Open inquiry →
      </Link>
    </article>
  );
}

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireStaff();
  const filters = parseInboxFilters(await searchParams);
  const [inquiries, stats] = await Promise.all([
    listInboxInquiries(filters, session.user.id),
    getInboxStats(),
  ]);
  const filtered = hasActiveInboxFilters(filters);

  const selectCls =
    "h-11 border border-navy/20 bg-white px-3 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Inquiries</h1>
          <p className="mt-1 text-sm text-navy/70">
            {stats.total} {stats.total === 1 ? "inquiry" : "inquiries"} in total
            {stats.newCount > 0 ? (
              <span className="ml-1 font-medium text-forest">· {stats.newCount} new</span>
            ) : null}
            {stats.open > 0 ? <span className="ml-1 text-navy/70">· {stats.open} open</span> : null}.
          </p>
        </div>
        <Link href="/admin/listings" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          All listings
        </Link>
      </div>

      <form
        method="get"
        action="/admin/inquiries"
        className="mt-6 flex flex-wrap items-end gap-3 border border-navy/10 bg-white p-4"
      >
        <label className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Type
          <select name="type" defaultValue={filters.type ?? ""} className={`${selectCls} mt-1 block w-40`}>
            <option value="">All types</option>
            <option value="listing">Listing</option>
            <option value="contact">Contact</option>
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Status
          <select name="status" defaultValue={filters.status ?? ""} className={`${selectCls} mt-1 block w-40`}>
            <option value="">All statuses</option>
            {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map((status) => (
              <option key={status} value={status}>
                {INQUIRY_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Assignee
          <select name="assignee" defaultValue={filters.assignee ?? ""} className={`${selectCls} mt-1 block w-44`}>
            <option value="">Anyone</option>
            <option value="unassigned">Unassigned</option>
            <option value="me">Assigned to me</option>
          </select>
        </label>
        <label className="text-xs font-semibold uppercase tracking-wider text-navy/70">
          Follow-up
          <select name="due" defaultValue={filters.due ?? ""} className={`${selectCls} mt-1 block w-44`}>
            <option value="">Any date</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due today</option>
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          Apply
        </button>
        {filtered ? (
          <Link
            href="/admin/inquiries"
            className="inline-flex h-11 items-center justify-center px-2 text-sm font-medium text-navy/70 underline-offset-4 hover:underline"
          >
            Clear
          </Link>
        ) : null}
      </form>

      {inquiries.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">{filtered ? "No inquiries match these filters." : "No inquiries yet."}</p>
          <p className="mt-2 text-sm text-navy/70">
            {filtered
              ? "Try clearing the filters above."
              : "Inquiries sent from listing pages and the contact page will appear here."}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {inquiries.map((inquiry) => (
            <InquiryCard key={`${inquiry.type}-${inquiry.id}`} inquiry={inquiry} />
          ))}
        </div>
      )}
    </div>
  );
}
