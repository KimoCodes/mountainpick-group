import { describe, expect, it } from "vitest";
import {
  MARKETPLACE_COMMISSION_PERCENT,
  MARKETPLACE_COMMISSION_RATE,
  calcCommission,
  commissionFor,
  COMMISSION_TERMS,
} from "@/lib/commission";

describe("marketplace commission", () => {
  it("is a fixed 10% platform-wide", () => {
    expect(MARKETPLACE_COMMISSION_PERCENT).toBe(10);
    expect(MARKETPLACE_COMMISSION_RATE).toBe(0.1);
    expect(COMMISSION_TERMS).toContain("10%");
  });

  it("calculates and rounds to whole cents", () => {
    expect(calcCommission(1000)).toBe(100);
    expect(calcCommission(49.99)).toBe(5);
    expect(calcCommission(99.99)).toBe(10); // 9.999 → 10.00
    expect(calcCommission(0.05)).toBe(0.01); // 0.005 → 0.01
  });

  it("returns 0 for invalid amounts", () => {
    expect(calcCommission(0)).toBe(0);
    expect(calcCommission(-5)).toBe(0);
    expect(calcCommission(Number.NaN)).toBe(0);
  });

  it("formats a display string and tolerates missing prices", () => {
    expect(commissionFor("1000", "USD")).toBe("US$100.00");
    expect(commissionFor(null, "USD")).toBe("");
    expect(commissionFor("", "USD")).toBe("");
    expect(commissionFor("not-a-price", "USD")).toBe("");
  });
});
