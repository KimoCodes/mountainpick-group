export const ADMIN_MESSAGE_CHANNELS = ["IN_APP", "EMAIL", "BOTH"] as const;
export const ADMIN_MESSAGE_AUDIENCES = ["ONE", "SELECTED", "ALL"] as const;

export type AdminMessageChannel = (typeof ADMIN_MESSAGE_CHANNELS)[number];
export type AdminMessageAudience = (typeof ADMIN_MESSAGE_AUDIENCES)[number];

export const ADMIN_MESSAGE_LIMITS = {
  subjectMin: 3,
  subjectMax: 150,
  bodyMin: 2,
  bodyMax: 5000,
  maxRecipients: 100,
  manyRecipientThreshold: 5,
} as const;

export type AdminMessageFormValues = {
  subject: string;
  body: string;
  channel: AdminMessageChannel;
  audience: AdminMessageAudience;
  recipientIds: string[];
  isMarketing: boolean;
  confirmed: boolean;
};

type ValidationResult =
  | { ok: true; data: AdminMessageFormValues }
  | {
      ok: false;
      error: string;
      fieldErrors: Record<string, string>;
      values: Partial<AdminMessageFormValues>;
    };

function cleanText(form: FormData, key: string): string {
  return String(form.get(key) ?? "").replace(/\r\n?/g, "\n").trim();
}

export function validateAdminMessageForm(form: FormData): ValidationResult {
  const subject = cleanText(form, "subject");
  const body = cleanText(form, "body");
  const channel = String(form.get("channel") ?? "");
  const audience = String(form.get("audience") ?? "");
  const recipientId = String(form.get("recipientId") ?? "").trim();
  const recipientIds = form
    .getAll("recipientIds")
    .map((value) => String(value).trim())
    .filter(Boolean);
  const isMarketing = form.get("isMarketing") === "true" || form.get("isMarketing") === "on";
  const confirmed = form.get("confirmed") === "true" || form.get("confirmed") === "on";
  const fieldErrors: Record<string, string> = {};

  if (subject.length < ADMIN_MESSAGE_LIMITS.subjectMin || subject.length > ADMIN_MESSAGE_LIMITS.subjectMax) {
    fieldErrors.subject = `Use ${ADMIN_MESSAGE_LIMITS.subjectMin}-${ADMIN_MESSAGE_LIMITS.subjectMax} characters.`;
  }
  if (body.length < ADMIN_MESSAGE_LIMITS.bodyMin || body.length > ADMIN_MESSAGE_LIMITS.bodyMax) {
    fieldErrors.body = `Use ${ADMIN_MESSAGE_LIMITS.bodyMin}-${ADMIN_MESSAGE_LIMITS.bodyMax} characters.`;
  }
  if (!(ADMIN_MESSAGE_CHANNELS as readonly string[]).includes(channel)) {
    fieldErrors.channel = "Choose a delivery channel.";
  }
  if (!(ADMIN_MESSAGE_AUDIENCES as readonly string[]).includes(audience)) {
    fieldErrors.audience = "Choose an audience.";
  }

  let ids = [...new Set(recipientIds)];
  if (audience === "ONE") ids = recipientId ? [recipientId] : [];
  if (audience === "ALL") ids = [];
  if (audience === "ONE" && ids.length !== 1) fieldErrors.recipientId = "Choose one recipient.";
  if (audience === "SELECTED" && (ids.length < 1 || ids.length > ADMIN_MESSAGE_LIMITS.maxRecipients)) {
    fieldErrors.recipientIds = `Choose 1-${ADMIN_MESSAGE_LIMITS.maxRecipients} recipients.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors,
      values: {
        subject,
        body,
        ...(ADMIN_MESSAGE_CHANNELS.includes(channel as AdminMessageChannel)
          ? { channel: channel as AdminMessageChannel }
          : {}),
        ...(ADMIN_MESSAGE_AUDIENCES.includes(audience as AdminMessageAudience)
          ? { audience: audience as AdminMessageAudience }
          : {}),
        recipientIds: ids,
        isMarketing,
        confirmed,
      },
    };
  }

  return {
    ok: true,
    data: {
      subject,
      body,
      channel: channel as AdminMessageChannel,
      audience: audience as AdminMessageAudience,
      recipientIds: ids,
      isMarketing,
      confirmed,
    },
  };
}

export type InquiryReplyFormValues = {
  subject: string;
  body: string;
};

export function validateInquiryReplyForm(form: FormData):
  | { ok: true; data: InquiryReplyFormValues }
  | { ok: false; error: string; values: Partial<InquiryReplyFormValues> } {
  const subject = cleanText(form, "subject");
  const body = cleanText(form, "body");
  if (
    subject.length < ADMIN_MESSAGE_LIMITS.subjectMin ||
    subject.length > ADMIN_MESSAGE_LIMITS.subjectMax ||
    body.length < ADMIN_MESSAGE_LIMITS.bodyMin ||
    body.length > ADMIN_MESSAGE_LIMITS.bodyMax
  ) {
    return {
      ok: false,
      error: `Use ${ADMIN_MESSAGE_LIMITS.subjectMin}-${ADMIN_MESSAGE_LIMITS.subjectMax} characters for the subject and ${ADMIN_MESSAGE_LIMITS.bodyMin}-${ADMIN_MESSAGE_LIMITS.bodyMax} for the reply.`,
      values: { subject, body },
    };
  }
  return { ok: true, data: { subject, body } };
}
