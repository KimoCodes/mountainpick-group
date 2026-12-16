import {
  COLLAB_REQUEST_STATUS_LABELS,
  type CollabRequestStatus,
} from "@/lib/collab-validation";

const CHIP: Record<CollabRequestStatus, string> = {
  PENDING: "border-gold bg-gold/25 text-gold-600",
  ACCEPTED: "border-forest/40 bg-forest/10 text-forest",
  DECLINED: "border-navy/30 bg-navy/10 text-navy",
};

export function CollabRequestStatusChip({ status }: { status: string }) {
  const key = (status in CHIP ? status : "PENDING") as CollabRequestStatus;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CHIP[key]}`}>
      {COLLAB_REQUEST_STATUS_LABELS[key]}
    </span>
  );
}
