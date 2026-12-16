import { SUPPORT_STATUS_LABELS, type SupportStatus } from "@/lib/support-validation";

const styles: Record<SupportStatus, string> = {
  OPEN: "bg-gold text-navy",
  ANSWERED: "border border-forest/40 bg-forest/10 text-forest",
  CLOSED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function TicketStatusChip({ status, className = "" }: { status: SupportStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${styles[status]} ${className}`}>
      {SUPPORT_STATUS_LABELS[status]}
    </span>
  );
}
