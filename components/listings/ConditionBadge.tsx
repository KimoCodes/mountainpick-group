import { LISTING_CONDITION_LABELS, LISTING_CONDITION_MEANINGS, type ListingCondition } from "@/lib/listing-validation";

// On ivory/white: all pass WCAG AA (>=4.5:1) at text-xs.
const styles: Record<ListingCondition, string> = {
  NEW: "border border-forest/40 bg-forest/10 text-forest",
  LIKE_NEW: "bg-gold text-navy",
  USED: "border border-navy/25 bg-navy/10 text-navy",
  REFURBISHED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

// On the navy hero: forest/navy text would fail contrast, so invert to light-on-dark.
const darkStyles: Record<ListingCondition, string> = {
  NEW: "bg-forest text-ivory",
  LIKE_NEW: "bg-gold text-navy",
  USED: "border border-ivory/40 bg-ivory/10 text-ivory",
  REFURBISHED: "border border-ivory/40 bg-ivory/25 text-ivory",
};

export function ConditionBadge({ condition, onDark = false, className = "" }: { condition: ListingCondition; onDark?: boolean; className?: string }) {
  const palette = onDark ? darkStyles : styles;
  return (
    <span
      title={LISTING_CONDITION_MEANINGS[condition]}
      className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${palette[condition]} ${className}`}
    >
      {LISTING_CONDITION_LABELS[condition]}
    </span>
  );
}
