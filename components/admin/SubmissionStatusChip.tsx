import { SUBMISSION_STATUS_LABELS, type SubmissionStatus } from "@/lib/seller-validation";

const CHIP: Record<SubmissionStatus, string> = {
  RECEIVED: "border-navy/30 bg-navy/10 text-navy",
  UNDER_REVIEW: "border-gold bg-gold/25 text-gold-600",
  APPROVED: "border-forest/40 bg-forest/10 text-forest",
  REJECTED: "border-red-800/30 bg-red-50 text-red-800",
};

export function SubmissionStatusChip({ status }: { status: string }) {
  const key = (status in CHIP ? status : "RECEIVED") as SubmissionStatus;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CHIP[key]}`}
    >
      {SUBMISSION_STATUS_LABELS[key]}
    </span>
  );
}
