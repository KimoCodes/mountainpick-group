import { describe, expect, it } from "vitest";
import { referenceFromSubject } from "@/lib/email-inbound";

describe("incoming email reference parsing", () => {
  it("extracts a tracking reference from a reply subject", () => {
    expect(referenceFromSubject("Re: [Tensorafrica] Support reply · MP-ABC12345")).toBe(
      "MP-ABC12345",
    );
  });

  it("returns null when a subject has no valid reference", () => {
    expect(referenceFromSubject("Re: General question")).toBeNull();
  });
});
