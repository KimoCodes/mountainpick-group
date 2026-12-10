import { describe, it, expect, vi, afterEach } from "vitest";
import { rateLimit } from "@/lib/rate-limit";

afterEach(() => vi.useRealTimers());

describe("rateLimit", () => {
  it("allows up to the limit, then blocks", () => {
    const key = "t1";
    for (let i = 0; i < 3; i++) expect(rateLimit(key, 3, 60_000).ok).toBe(true);
    const blocked = rateLimit(key, 3, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("tracks keys independently", () => {
    rateLimit("a", 1, 60_000);
    expect(rateLimit("a", 1, 60_000).ok).toBe(false);
    expect(rateLimit("b", 1, 60_000).ok).toBe(true);
  });

  it("allows again after the window passes", () => {
    vi.useFakeTimers();
    rateLimit("w", 1, 1_000);
    expect(rateLimit("w", 1, 1_000).ok).toBe(false);
    vi.advanceTimersByTime(1_500);
    expect(rateLimit("w", 1, 1_000).ok).toBe(true);
  });
});
