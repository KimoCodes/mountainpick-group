/**
 * Fixed marketplace commission — Phase 3 business decision: a single
 * platform-wide rate, not configurable per listing or per seller.
 * Pure module (no DB, no Next imports) so it stays unit-testable.
 */
import { formatPrice } from "@/lib/listing-validation";
import type { AmountLike } from "@/lib/orders";

/** Percent shown in terms copy, e.g. 10. */
export const MARKETPLACE_COMMISSION_PERCENT = 10;
/** Same rate as a multiplier for calculations. */
export const MARKETPLACE_COMMISSION_RATE = MARKETPLACE_COMMISSION_PERCENT / 100;

/** Commission owed on a completed deal, rounded to whole cents. */
export function calcCommission(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * MARKETPLACE_COMMISSION_RATE * 100) / 100;
}

/** Commission as a display string, e.g. "50.00 USD" ("" when price unknown). */
export function commissionFor(price: AmountLike | null | undefined, currency: string): string {
  if (price === null || price === undefined || price.toString().trim() === "") return "";
  const value = Number(price.toString().replace(/,/g, ""));
  if (!Number.isFinite(value)) return "";
  return formatPrice(calcCommission(value), currency) ?? "";
}

/** Standard terms sentence shown on /sell, submissions and project pages. */
export const COMMISSION_TERMS =
  `Tensorafrica charges a fixed commission of ${MARKETPLACE_COMMISSION_PERCENT}% on completed sales, settled between the parties when a deal closes. Submitting a project and receiving inquiries are free.`;
