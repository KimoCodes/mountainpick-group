import {
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/lib/collab-validation";

const STYLES: Record<ReportStatus, string> = {
  OPEN: "border-gold bg-gold/25 text-gold-600",
  RESOLVED: "border-forest/40 bg-forest/10 text-forest",
  DISMISSED: "border-navy/30 bg-navy/10 text-navy",
};

export function ReportStatusChip({ status }: { status: string }) {
  const key = (status in STYLES ? status : "OPEN") as ReportStatus;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLES[key]}`}>
      {REPORT_STATUS_LABELS[key]}
    </span>
  );
}
