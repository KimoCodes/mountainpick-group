import Link from "next/link";
import { toggleInquiryRead } from "@/app/admin/(panel)/inquiries/actions";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_TYPE_LABELS,
  type InquiryStatus,
  type InquiryType,
} from "@/lib/inquiry-workflow";

const STATUS_CHIP: Record<InquiryStatus, string> = {
  NEW: "border-forest/40 bg-forest/10 text-forest",
  OPEN: "border-navy/30 bg-navy/10 text-navy",
  FOLLOW_UP: "border-gold bg-gold/25 text-gold-600",
  CLOSED: "border-navy/20 bg-white text-navy/55",
};

export function StatusChip({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_CHIP[status]}`}>
      {INQUIRY_STATUS_LABELS[status]}
    </span>
  );
}

export function TypeChip({ type }: { type: InquiryType }) {
  return (
    <span className="inline-flex items-center rounded-full border border-navy/20 bg-ivory px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-navy/70">
      {INQUIRY_TYPE_LABELS[type]}
    </span>
  );
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/** yyyy-mm-dd in the server's local timezone (matches <input type="date"> values). */
export function toDateInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function FollowUpMarker({ date }: { date: Date }) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const overdue = date.getTime() < start.getTime();
  const dueToday = date.getTime() >= start.getTime() && date.getTime() < end.getTime();
  return (
    <span className={`text-xs font-medium ${overdue ? "text-red-800" : dueToday ? "text-gold-600" : "text-navy/70"}`}>
      {overdue ? "Follow-up overdue · " : dueToday ? "Follow-up due today · " : "Follow-up · "}
      {formatDate(date)}
    </span>
  );
}

export function ReadButton({ id, type, read }: { id: string; type: InquiryType; read: boolean }) {
  return (
    <form action={toggleInquiryRead} className="inline">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="type" value={type} />
      <button
        type="submit"
        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
          read
            ? "border-navy/20 bg-white text-navy/70 hover:border-navy/40 hover:text-navy"
            : "border-forest/40 bg-forest/10 text-forest hover:bg-forest/20"
        }`}
        title={read ? "Mark as unread" : "Mark as read"}
      >
        {read ? "Read" : "New"}
      </button>
    </form>
  );
}

export function ListingRef({ listingId, title }: { listingId: string; title: string }) {
  return (
    <p className="mt-1 text-sm text-navy/70">
      Re:{" "}
      <Link href={`/admin/listings/${listingId}`} className="font-medium text-forest underline-offset-2 hover:underline">
        {title}
      </Link>
    </p>
  );
}
