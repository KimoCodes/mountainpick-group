import nodemailer from "nodemailer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const dbMocks = vi.hoisted(() => ({
  create: vi.fn(),
  findMany: vi.fn(),
  updateMany: vi.fn(),
  update: vi.fn(),
  recipientUpdate: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    emailDelivery: {
      create: dbMocks.create,
      findMany: dbMocks.findMany,
      updateMany: dbMocks.updateMany,
      update: dbMocks.update,
    },
    adminMessageRecipient: { update: dbMocks.recipientUpdate },
    $transaction: dbMocks.transaction,
  },
}));

const sendMail = vi.fn();
const transport = { sendMail } as unknown as ReturnType<typeof nodemailer.createTransport>;

describe("platform email templates", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    let queueCall = 0;
    let queuedRow: Record<string, unknown> | null = null;
    dbMocks.create.mockImplementation(({ data }) => {
      queuedRow = { id: "delivery-1", ...data, attempts: 0, adminMessageRecipientId: null };
      return Promise.resolve({ id: "delivery-1" });
    });
    dbMocks.findMany.mockImplementation(() => {
      queueCall++;
      if (queueCall % 2 === 1) return Promise.resolve([{ id: "delivery-1" }]);
      return Promise.resolve([queuedRow]);
    });
    dbMocks.updateMany.mockResolvedValue({ count: 1 });
    dbMocks.update.mockReturnValue({});
    dbMocks.recipientUpdate.mockReturnValue({});
    dbMocks.transaction.mockResolvedValue([]);
    vi.stubEnv("SMTP_HOST", "smtp.test.invalid");
    vi.stubEnv("SMTP_PORT", "587");
    vi.stubEnv("SMTP_USER", "test-user");
    vi.stubEnv("SMTP_PASS", "test-password");
    vi.stubEnv("SMTP_FROM", "MountainPick <sender@example.test>");
    vi.stubEnv("EMAIL_FROM", "sender@example.test");
    vi.stubEnv("CONTACT_TO_EMAIL", "team@example.test");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("BETTER_AUTH_URL", "https://platform.example.test/");
    vi.mocked(nodemailer.createTransport).mockReturnValue(transport);
    sendMail.mockResolvedValue({ messageId: "mock-message" });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("sends a branded HTML and text contact notification and escapes user content", async () => {
    const { sendEnquiryEmail } = await import("@/lib/email");
    const result = await sendEnquiryEmail({
      name: "Kimo <Admin>",
      organisation: "Example & Co",
      email: "kimo@example.test",
      category: "Project enquiry",
      subject: "Build <portal>",
      message: "Please build a <script>alert(1)</script> workflow.",
      project: "",
    });

    expect(result).toBe("sent");
    expect(sendMail).toHaveBeenCalledOnce();
    const message = sendMail.mock.calls[0][0];
    expect(message.from).toBe("Tensorafrica <sender@example.test>");
    expect(message.to).toBe("team@example.test");
    expect(message.replyTo).toBe("kimo@example.test");
    expect(message.text).toContain("Please build a <script>alert(1)</script> workflow.");
    expect(message.html).toContain("Kimo &lt;Admin&gt;");
    expect(message.html).toContain("Please build a &lt;script&gt;alert(1)&lt;/script&gt; workflow.");
    expect(message.html).not.toContain("<script>alert(1)</script>");
  });

  it("formats listing and software request notifications with their details", async () => {
    const { sendListingInquiryEmail, sendServiceRequestEmail } = await import("@/lib/email");

    expect(await sendListingInquiryEmail(
      { name: "Aline", email: "aline@example.test", phone: "+250700000000", message: "Can we discuss this listing?" },
      { title: "Studio space", slug: "studio-space" },
    )).toBe("sent");

    expect(await sendServiceRequestEmail({
      name: "Jean",
      email: "jean@example.test",
      organisation: "Example Ltd",
      phone: "+250700000001",
      reference: "MP-TEST0001",
      title: "Inventory portal",
      category: "Web application",
      budget: "USD 5,000",
      timeline: "3 months",
      description: "Build an inventory portal for our team.",
      source: "public",
    })).toBe("sent");

    const listingMessage = sendMail.mock.calls[0][0];
    expect(listingMessage.text).toContain("Listing page: https://tensorafrica.com/buy-sell/studio-space");
    expect(listingMessage.html).toContain("New listing enquiry");
    const requestMessage = sendMail.mock.calls[1][0];
    expect(requestMessage.text).toContain("Reference: MP-TEST0001");
    expect(requestMessage.html).toContain("Project brief");
    expect(requestMessage.html).toContain("USD 5,000");
  });

  it("adds a usable tracking button and account verification button", async () => {
    const { sendTrackingConfirmationEmail, sendVerificationEmail } = await import("@/lib/email");

    expect(await sendTrackingConfirmationEmail({
      to: "client@example.test",
      name: "Client",
      reference: "MP-TEST0002",
      received: "your project request \"Inventory portal\"",
      trackPath: "/track",
    })).toBe("sent");

    expect(await sendVerificationEmail({
      to: "new-user@example.test",
      name: "New User",
      url: "https://platform.example.test/verify?token=abc123",
    })).toBe("sent");

    const confirmation = sendMail.mock.calls[0][0];
    expect(confirmation.text).toContain("https://platform.example.test/track");
    expect(confirmation.html).toContain('href="https://platform.example.test/track"');
    expect(confirmation.html).toContain("MP-TEST0002");
    const verification = sendMail.mock.calls[1][0];
    expect(verification.html).toContain('href="https://platform.example.test/verify?token=abc123"');
    expect(verification.subject).toContain("Tensorafrica");
  });

  it("sends a reusable communication email with full content and company reply-to", async () => {
    const { sendCommunicationEmail } = await import("@/lib/email");
    const result = await sendCommunicationEmail({
      to: "client@example.test",
      name: "Client",
      subject: "Request update",
      message: "The full reply body is included.",
      reference: "MP-TEST0003",
      trackUrl: "https://platform.example.test/track",
      eventType: "request_update",
      sourceId: "request-1",
    });

    expect(result).toBe("sent");
    const message = sendMail.mock.calls[0][0];
    expect(message.to).toBe("client@example.test");
    expect(message.subject).toContain("MP-TEST0003");
    expect(message.replyTo).toBe("team@example.test");
    expect(message.text).toContain("The full reply body is included.");
    expect(message.text).toContain("Reference: MP-TEST0003");
    expect(message.html).toContain("The full reply body is included.");
    expect(message.html).toContain("MP-TEST0003");
  });

  it("adds the reference and buyer reply-to to support ticket staff email", async () => {
    const { sendSupportTicketEmail } = await import("@/lib/email");
    const result = await sendSupportTicketEmail({
      reference: "MP-TEST0004",
      subject: "Cannot open download",
      buyerName: "Buyer",
      buyerEmail: "buyer@example.test",
      context: "Order MP-ORDER001",
      body: "The download link is not working.",
    });

    expect(result).toBe("sent");
    const message = sendMail.mock.calls[0][0];
    expect(message.subject).toContain("MP-TEST0004");
    expect(message.replyTo).toBe("buyer@example.test");
    expect(message.text).toContain("The download link is not working.");
  });

  it("uses the Tensorafrica sender with Resend and sends both body formats", async () => {
    vi.stubEnv("SMTP_HOST", "");
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASS", "");
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("CONTACT_FROM_EMAIL", "MountainPick <sender@example.test>");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const { sendVerificationEmail } = await import("@/lib/email");
    expect(await sendVerificationEmail({ to: "user@example.test", name: "User", url: "https://platform.example.test/verify" })).toBe("sent");
    const [, request] = fetchMock.mock.calls[0];
    const body = JSON.parse(request.body);
    expect(body.from).toBe("Tensorafrica <sender@example.test>");
    expect(body.text).toContain("Confirm your email address");
    expect(body.html).toContain("Tensorafrica");
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });
});
