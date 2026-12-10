import { LISTING_CONDITION_LABELS, LISTING_CONDITION_MEANINGS, type ListingCondition } from "@/lib/listing-validation";

const styles: Record<ListingCondition, string> = {
  NEW: "border border-forest/40 bg-forest/10 text-forest",
  LIKE_NEW: "bg-gold text-navy",
  USED: "border border-navy/25 bg-navy/10 text-navy",
  REFURBISHED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function ConditionBadge({ condition, className = "" }: { condition: ListingCondition; className?: string }) {
  return (
    <span
      title={LISTING_CONDITION_MEANINGS[condition]}
      className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${styles[condition]} ${className}`}
    >
      {LISTING_CONDITION_LABELS[condition]}
    </span>
  );
}
