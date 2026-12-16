import { COLLAB_TERMS_LABELS, type CollabTermsValue } from "@/lib/collab-validation";

const CHIP: Record<CollabTermsValue, string> = {
  VOLUNTEER: "border-navy/30 bg-navy/10 text-navy",
  PAID: "border-forest/40 bg-forest/10 text-forest",
  REVENUE_SHARE: "border-gold bg-gold/25 text-gold-600",
};

export function CollabTermsChip({ terms }: { terms: string }) {
  const key = (terms in CHIP ? terms : "VOLUNTEER") as CollabTermsValue;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CHIP[key]}`}>
      {COLLAB_TERMS_LABELS[key]}
    </span>
  );
}
