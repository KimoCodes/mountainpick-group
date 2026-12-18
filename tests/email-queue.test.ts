import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  updateMany: vi.fn(),
  update: vi.fn(),
  recipientUpdate: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    emailDelivery: {
      findMany: mocks.findMany,
      updateMany: mocks.updateMany,
      update: mocks.update,
    },
    adminMessageRecipient: {
      update: mocks.recipientUpdate,
    },
    $transaction: mocks.transaction,
  },
}));

import { processEmailQueue } from "@/lib/email";

const queueRow = {
  id: "delivery-1",
  to: "recipient@example.com",
  subject: "Test",
  text: "Test",
  html: "<p>Test</p>",
  replyTo: null,
  attempts: 0,
  adminMessageRecipientId: null,
};

describe("email queue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("EMAIL_PROVIDER", "resend");
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("CONTACT_FROM_EMAIL", "notifications@example.com");
    mocks.findMany
      .mockResolvedValueOnce([{ id: queueRow.id }])
      .mockResolvedValueOnce([queueRow]);
    mocks.updateMany.mockResolvedValue({ count: 1 });
    mocks.update.mockReturnValue({});
    mocks.recipientUpdate.mockReturnValue({});
    mocks.transaction.mockResolvedValue([]);
  });

  it("marks a successful provider delivery as sent", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 200 })));
    const result = await processEmailQueue();
    expect(result.sent).toBe(1);
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: "SENT", attempts: 1 }),
      }),
    );
  });

  it("schedules a failed provider delivery for retry", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
    const result = await processEmailQueue();
    expect(result.failed).toBe(1);
    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "PENDING",
          attempts: 1,
          lastError: "Email provider delivery failed",
        }),
      }),
    );
  });
});
