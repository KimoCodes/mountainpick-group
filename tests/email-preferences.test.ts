import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const upsert = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    emailPreference: {
      findUnique,
      upsert,
    },
  },
}));

describe("email preferences", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("defaults registered users to receiving general updates", async () => {
    findUnique.mockResolvedValue(null);
    const { getEmailPreferences } = await import("@/lib/email-preferences");
    await expect(getEmailPreferences("user-1")).resolves.toEqual({
      generalUpdatesOptedOut: false,
      newsletterOptedOut: false,
    });
  });

  it("reads general update and newsletter opt-outs", async () => {
    findUnique.mockResolvedValue({
      generalUpdatesOptedOutAt: new Date(),
      marketingOptedOutAt: new Date(),
    });
    const { getEmailPreferences } = await import("@/lib/email-preferences");
    await expect(getEmailPreferences("user-1")).resolves.toEqual({
      generalUpdatesOptedOut: true,
      newsletterOptedOut: true,
    });
  });
});
