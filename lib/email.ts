import nodemailer from "nodemailer";
import type { CleanEnquiry } from "@/lib/contact-validation";
import type { CleanListingInquiry } from "@/lib/listing-validation";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";
import { getEmailPreferences } from "@/lib/email-preferences";

export type SendResult = "sent" | "not_configured" | "failed" | "skipped";

export type DetailedSendResult = {
  status: SendResult;
  providerMessageId?: string;
  providerError?: string;
};

type Delivery = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export type EmailTemplate = {
  eyebrow: string;
  title: string;
  intro: string;
  details?: { label: string; value: string }[];
  messageLabel?: string;
  message?: string;
  cta?: { label: string; href: string };
  unsubscribeUrl?: string;
};

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function resendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL);
}

/** True when any delivery provider (SMTP or Resend) is configured. */
export function emailConfigured(): boolean {
  return smtpConfigured() || resendConfigured();
}

function brandedFrom(configured: string): string {
  const address = configured.match(/<\s*([^<>]+)\s*>/)?.[1]?.trim() ?? configured.trim();
  return `Tensorafrica <${address}>`;
}

export function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (char) => entities[char] ?? char);
}

function safeHref(value: string): string {
  try {
    const url = new URL(value, siteConfig.url);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : siteConfig.url;
  } catch {
    return siteConfig.url;
  }
}

export function renderEmail(template: EmailTemplate): { text: string; html: string } {
  const safeSiteUrl = escapeHtml(siteConfig.url);
  const detailsText = (template.details ?? []).map(({ label, value }) => `${label}: ${value}`);
  const text = [
    "TENSORAFRICA",
    template.eyebrow.toUpperCase(),
    "",
    template.title,
    "",
    template.intro,
    ...(detailsText.length ? ["", ...detailsText] : []),
    ...(template.message ? ["", template.messageLabel ?? "Message", template.message] : []),
    ...(template.cta ? ["", `${template.cta.label}:`, safeHref(template.cta.href)] : []),
    ...(template.unsubscribeUrl ? ["", "Unsubscribe:", safeHref(template.unsubscribeUrl)] : []),
    "",
    siteConfig.tagline,
    siteConfig.url,
  ].join("\n");

  const detailRows = (template.details ?? []).map(({ label, value }) => `
    <tr>
      <th align="left" valign="top" style="padding:12px 14px;border-bottom:1px solid #e6e9e5;color:#52616b;font-size:13px;font-weight:600;width:32%;">${escapeHtml(label)}</th>
      <td valign="top" style="padding:12px 14px;border-bottom:1px solid #e6e9e5;color:#152d3c;font-size:14px;line-height:1.55;word-break:break-word;">${escapeHtml(value).replace(/\n/g, "<br>")}</td>
    </tr>`).join("");
  const message = template.message ? `
    <div style="margin-top:24px;">
      <h2 style="margin:0 0 10px;color:#152d3c;font-size:15px;line-height:1.4;">${escapeHtml(template.messageLabel ?? "Message")}</h2>
      <div style="padding:16px;border-radius:10px;background:#f1efe9;color:#263d4a;font-size:14px;line-height:1.7;white-space:pre-wrap;word-break:break-word;">${escapeHtml(template.message)}</div>
    </div>` : "";
  const cta = template.cta ? `
    <p style="margin:26px 0 0;">
      <a href="${escapeHtml(safeHref(template.cta.href))}" style="display:inline-block;padding:13px 20px;border-radius:999px;background:#315b49;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">${escapeHtml(template.cta.label)}</a>
    </p>` : "";
    const unsubscribe = template.unsubscribeUrl ? `
      <p style="margin:24px 0 0;color:#65727a;font-size:12px;line-height:1.5;">
        <a href="${escapeHtml(safeHref(template.unsubscribeUrl))}" style="color:#315b49;text-decoration:underline;">Unsubscribe from marketing email</a>
      </p>` : "";

  const html = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(template.title)}</title></head>
  <body style="margin:0;padding:0;background:#f1efe9;font-family:Arial,Helvetica,sans-serif;color:#152d3c;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1efe9;padding:28px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;">
          <tr><td style="padding:0 8px 16px;">
            <div style="font-size:18px;font-weight:700;letter-spacing:.04em;color:#152d3c;">Tensorafrica</div>
            <div style="margin-top:5px;color:#52616b;font-size:12px;">${escapeHtml(siteConfig.tagline)}</div>
          </td></tr>
          <tr><td style="padding:30px 28px;background:#ffffff;border:1px solid #e5e5df;border-radius:16px;">
            <div style="color:#315b49;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;">${escapeHtml(template.eyebrow)}</div>
            <h1 style="margin:10px 0 12px;color:#152d3c;font-size:26px;line-height:1.2;">${escapeHtml(template.title)}</h1>
            <p style="margin:0;color:#405461;font-size:15px;line-height:1.7;">${escapeHtml(template.intro).replace(/\n/g, "<br>")}</p>
            ${detailRows ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;border:1px solid #e6e9e5;border-radius:10px;border-collapse:separate;border-spacing:0;overflow:hidden;">${detailRows}</table>` : ""}
            ${message}
            ${cta}
            ${unsubscribe}
          </td></tr>
          <tr><td style="padding:18px 8px 0;color:#65727a;font-size:12px;line-height:1.6;">
            <div>Tensorafrica · ${escapeHtml(siteConfig.tagline)}</div>
            <div><a href="${safeSiteUrl}" style="color:#315b49;text-decoration:underline;">${safeSiteUrl}</a></div>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  return { text, html };
}

/**
 * Provider delivery path used by the queue. Resend is preferred when configured;
 * SMTP is the fallback. Credentials come only from server environment variables.
 */
export async function deliverEmailDetailed({
  to,
  subject,
  text,
  html,
  replyTo,
}: Delivery): Promise<DetailedSendResult> {
  if (!to) return { status: "not_configured", providerError: "Recipient is missing" };

  const provider = process.env.EMAIL_PROVIDER?.toLowerCase();
  const preferResend =
    provider === "resend" || (provider !== "smtp" && resendConfigured());

  if (preferResend && resendConfigured()) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (!apiKey || !from) {
      return { status: "not_configured", providerError: "Resend credentials are missing" };
    }
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: brandedFrom(from),
          to: [to],
          ...(replyTo ? { reply_to: replyTo } : {}),
          subject,
          text,
          html,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        console.error(`email: provider responded ${res.status}`); // no personal data logged
        return {
          status: "failed",
          providerError: `Resend responded with HTTP ${res.status}`,
        };
      }
      let payload: { id?: string } = {};
      if (typeof res.json === "function") {
        try {
          payload = await res.json() as { id?: string };
        } catch {
          // A 2xx response is still provider acceptance even if the body is empty.
        }
      }
      return {
        status: "sent",
        providerMessageId: payload.id,
      };
    } catch {
      console.error("email: delivery request failed");
      return { status: "failed", providerError: "Resend request failed" };
    }
  }

  if (smtpConfigured()) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    try {
      const info = await transport.sendMail({
        from: brandedFrom(process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.CONTACT_TO_EMAIL || to),
        to,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
        html,
      });
      const rejected = Array.isArray(info.rejected) ? info.rejected : [];
      if (rejected.length > 0) {
        return {
          status: "failed",
          providerError: `SMTP rejected recipient${rejected.length === 1 ? "" : "s"}`,
        };
      }
      return {
        status: "sent",
        providerMessageId: info.messageId,
      };
    } catch {
      console.error("email: SMTP delivery failed"); // no personal data logged
      return { status: "failed", providerError: "SMTP delivery failed" };
    }
  }

  return { status: "not_configured", providerError: "Email provider is not configured" };
}

export async function deliverEmail(delivery: Delivery): Promise<SendResult> {
  return (await deliverEmailDetailed(delivery)).status;
}

export type EnqueueEmailInput = Delivery & {
  eventType?: string;
  sourceId?: string;
  adminMessageRecipientId?: string;
};

const EMAIL_MAX_ATTEMPTS = 5;
const EMAIL_CLAIM_MS = 5 * 60 * 1000;

function retryDelayMs(attempt: number): number {
  return [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000, 24 * 60 * 60_000][
    Math.max(0, Math.min(attempt - 1, 4))
  ];
}

/** Adds a durable email to the outbox. Provider delivery is deliberately detached. */
export async function enqueueEmail(
  input: EnqueueEmailInput,
  processImmediately = true,
): Promise<string | null> {
  if (!input.to) return null;

  try {
    const row = await db.emailDelivery.create({
      data: {
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
        replyTo: input.replyTo ?? null,
        eventType: input.eventType ?? null,
        sourceId: input.sourceId ?? null,
        adminMessageRecipientId: input.adminMessageRecipientId ?? null,
        status: "PENDING",
        attempts: 0,
        nextAttemptAt: new Date(),
      },
      select: { id: true },
    });

    // Immediate best-effort attempt; the cron/worker endpoint remains the
    // durable retry path if this process exits before delivery completes.
    if (processImmediately) {
      void processEmailQueue().catch(() => {
        console.error("email: immediate queue processing failed");
      });
    }
    return row.id;
  } catch {
    console.error("email: queue write failed");
    return null;
  }
}

export type EmailQueueResult = {
  sent: number;
  failed: number;
  skipped: number;
};

/** Claims and processes the durable email queue. Safe to invoke from a cron/worker. */
export async function processEmailQueue(): Promise<EmailQueueResult> {
  const now = new Date();
  const candidates = await db.emailDelivery.findMany({
    where: {
      attempts: { lt: EMAIL_MAX_ATTEMPTS },
      OR: [
        { status: "PENDING", nextAttemptAt: { lte: now } },
        { status: "PROCESSING", leaseUntil: { lte: now } },
      ],
    },
    orderBy: [{ nextAttemptAt: "asc" }],
    take: 20,
    select: { id: true },
  });

  if (candidates.length === 0) return { sent: 0, failed: 0, skipped: 0 };

  const ids = candidates.map((row) => row.id);
  const leaseUntil = new Date(now.getTime() + EMAIL_CLAIM_MS);
  await db.emailDelivery.updateMany({
    where: {
      id: { in: ids },
      attempts: { lt: EMAIL_MAX_ATTEMPTS },
      OR: [
        { status: "PENDING", nextAttemptAt: { lte: now } },
        { status: "PROCESSING", leaseUntil: { lte: now } },
      ],
    },
    data: { status: "PROCESSING", leaseUntil },
  });

  const rows = await db.emailDelivery.findMany({
    where: { id: { in: ids }, status: "PROCESSING", leaseUntil },
    select: {
      id: true,
      to: true,
      subject: true,
      text: true,
      html: true,
      replyTo: true,
      attempts: true,
      adminMessageRecipientId: true,
    },
  });

  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    const result = await deliverEmailDetailed({
      to: row.to,
      subject: row.subject,
      text: row.text,
      html: row.html,
      replyTo: row.replyTo ?? undefined,
    });

    const attempt = row.attempts + 1;
    if (result.status === "sent") {
      await db.$transaction([
        db.emailDelivery.update({
          where: { id: row.id },
          data: {
            status: "SENT",
            attempts: attempt,
            leaseUntil: null,
            lastError: null,
            providerMessageId: result.providerMessageId ?? null,
            providerError: null,
            sentAt: new Date(),
          },
        }),
        ...(row.adminMessageRecipientId
          ? [
              db.adminMessageRecipient.update({
                where: { id: row.adminMessageRecipientId },
                data: { emailStatus: "SENT", emailError: null },
              }),
            ]
          : []),
      ]);
      sent++;
      continue;
    }

    const terminal = attempt >= EMAIL_MAX_ATTEMPTS;
    const error =
      result.status === "not_configured"
        ? "Email provider is not configured"
        : "Email provider delivery failed";
    await db.$transaction([
      db.emailDelivery.update({
        where: { id: row.id },
        data: {
          status: terminal ? "FAILED" : "PENDING",
          attempts: attempt,
          leaseUntil: null,
          nextAttemptAt: terminal ? new Date() : new Date(Date.now() + retryDelayMs(attempt)),
          lastError: error,
          providerError: result.providerError ?? null,
        },
      }),
      ...(row.adminMessageRecipientId
        ? [
            db.adminMessageRecipient.update({
              where: { id: row.adminMessageRecipientId },
              data: {
                emailStatus: terminal ? "FAILED" : "PENDING",
                emailError: terminal ? error : null,
              },
            }),
          ]
        : []),
    ]);
    failed++;
  }

  return { sent, failed, skipped: candidates.length - rows.length };
}

export async function resendEmailDelivery(id: string): Promise<boolean> {
  if (!id) return false;
  try {
    const delivery = await db.emailDelivery.findUnique({
      where: { id },
      select: { id: true, status: true, adminMessageRecipientId: true },
    });
    if (!delivery || (delivery.status !== "FAILED" && delivery.status !== "BOUNCED")) {
      return false;
    }

    await db.$transaction([
      db.emailDelivery.update({
        where: { id: delivery.id },
        data: {
          status: "PENDING",
          attempts: 0,
          nextAttemptAt: new Date(),
          leaseUntil: null,
          lastError: null,
          providerError: null,
          bouncedAt: null,
        },
      }),
      ...(delivery.adminMessageRecipientId
        ? [
            db.adminMessageRecipient.update({
              where: { id: delivery.adminMessageRecipientId },
              data: { emailStatus: "PENDING", emailError: null },
            }),
          ]
        : []),
    ]);
    await processEmailQueue();
    return true;
  } catch (error) {
    console.error("email: resend failed", error);
    return false;
  }
}

async function queueDelivery(input: Delivery): Promise<SendResult> {
  const id = await enqueueEmail(input, false);
  if (!id) return "failed";
  try {
    await processEmailQueue();
    return "sent";
  } catch {
    console.error("email: queued delivery processing failed");
    return "sent";
  }

}

export type CommunicationEmailInput = {
  to: string;
  name: string;
  subject: string;
  eyebrow?: string;
  messageLabel?: string;
  message: string;
  reference?: string;
  trackUrl?: string;
  trackLabel?: string;
  details?: { label: string; value: string }[];
  eventType?: string;
  sourceId?: string;
  replyTo?: string;
  userId?: string;
  category?: "essential" | "general";
};

/** Reusable, best-effort email for website communications. */
export async function sendCommunicationEmail(input: CommunicationEmailInput): Promise<SendResult> {
  if (input.userId && input.category === "general") {
    const preferences = await getEmailPreferences(input.userId);
    if (preferences.generalUpdatesOptedOut) return "skipped";
  }
  const details = [
    ...(input.reference ? [{ label: "Reference", value: input.reference }] : []),
    ...(input.details ?? []),
  ];
  const subject =
    input.reference && !input.subject.includes(input.reference)
      ? `${input.subject} · ${input.reference}`
      : input.subject;
  const email = renderEmail({
    eyebrow: input.eyebrow ?? "Message from Tensorafrica",
    title: subject,
    intro: `Hello ${input.name},`,
    details,
    messageLabel: input.messageLabel ?? "Message",
    message: input.message,
    cta: input.trackUrl
      ? { label: input.trackLabel ?? "View your request", href: input.trackUrl }
      : undefined,
  });

  const id = await enqueueEmail(
    {
      to: input.to,
      subject: `[Tensorafrica] ${subject}`.slice(0, 200),
      text: email.text,
      html: email.html,
      replyTo: input.replyTo || process.env.CONTACT_TO_EMAIL || "tensorafrica@gmail.com",
      eventType: input.eventType,
      sourceId: input.sourceId,
    },
    false,
  );
  if (!id) return "failed";

  try {
    await processEmailQueue();
    return "sent";
  } catch {
    console.error("email: communication queue processing failed");
    return "sent";
  }
}

/** Queues platform email for durable delivery. Credentials come only from server environment variables. */
export async function sendEnquiryEmail(e: CleanEnquiry): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "New contact enquiry",
    title: e.subject,
    intro: "A new message was submitted through the Tensorafrica contact form. Reply directly to this email to respond.",
    details: [
      { label: "Name", value: e.name },
      { label: "Organisation", value: e.organisation || "Not provided" },
      { label: "Email", value: e.email },
      { label: "Category", value: e.category },
      ...(e.project ? [{ label: "Project", value: `${siteConfig.url}/projects/${e.project}` }] : []),
      { label: "Subject", value: e.subject },
    ],
    messageLabel: "Message",
    message: e.message,
  });

  return queueDelivery({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica] New enquiry: ${e.subject}`.slice(0, 200),
    ...email,
    replyTo: e.email,
  });
}

/** Notification email for a buy & sell listing inquiry (the message is already stored in the database). */
export async function sendListingInquiryEmail(
  inquiry: CleanListingInquiry,
  listing: { title: string; slug: string },
): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "New listing enquiry",
    title: listing.title,
    intro: "Someone has sent an enquiry about a Tensorafrica listing. Reply directly to this email to respond.",
    details: [
      { label: "Listing", value: listing.title },
      { label: "Listing page", value: `${siteConfig.url}/buy-sell/${listing.slug}` },
      { label: "Name", value: inquiry.name },
      { label: "Email", value: inquiry.email },
      { label: "Phone", value: inquiry.phone || "Not provided" },
    ],
    messageLabel: "Enquiry",
    message: inquiry.message,
  });

  return queueDelivery({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica] Listing enquiry: ${listing.title}`.slice(0, 200),
    ...email,
    replyTo: inquiry.email,
  });
}

/** Notification email for a new custom development service request (already stored first). */
export async function sendServiceRequestEmail(req: {
  name: string;
  email: string;
  organisation?: string | null;
  phone?: string | null;
  reference: string;
  title: string;
  category: string;
  budget?: string | null;
  timeline?: string | null;
  description: string;
  source: string;
}): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "New software request",
    title: req.title,
    intro: "A custom software request has been added to the Tensorafrica inbox. Reply directly to this email to respond.",
    details: [
      { label: "Reference", value: req.reference },
      { label: "Name", value: req.name },
      { label: "Organisation", value: req.organisation || "Not provided" },
      { label: "Email", value: req.email },
      ...(req.phone ? [{ label: "Phone", value: req.phone }] : []),
      { label: "Source", value: req.source },
      { label: "Category", value: req.category },
      ...(req.budget ? [{ label: "Budget", value: req.budget }] : []),
      ...(req.timeline ? [{ label: "Timeline", value: req.timeline }] : []),
    ],
    messageLabel: "Project brief",
    message: req.description,
  });

  return queueDelivery({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica] New software request: ${req.title}`.slice(0, 200),
    ...email,
    replyTo: req.email,
  });
}

/**
 * Confirmation sent to the submitter with their tracking code (best-effort — callers
 * must not fail the submission when this returns "failed" or "not_configured").
 */
export async function sendTrackingConfirmationEmail(opts: {
  /** Recipient — the address the submitter entered on the form. */
  to: string;
  name: string;
  reference: string;
  /** One line describing what was received, e.g. `your enquiry about "IM system"`. */
  received: string;
  /** Path of the lookup page, e.g. "/track" or "/sell/status". */
  trackPath: string;
}): Promise<SendResult> {
  const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
  const trackUrl = safeHref(`${base}${opts.trackPath.startsWith("/") ? opts.trackPath : `/${opts.trackPath}`}`);
  return sendCommunicationEmail({
    to: opts.to,
    name: opts.name,
    subject: `We received your request · ${opts.reference}`,
    eyebrow: "We received your message",
    messageLabel: "Request summary",
    message: `Thank you for sending ${opts.received}. Use your tracking code together with the email address you submitted to check for updates.`,
    reference: opts.reference,
    trackUrl,
    trackLabel: "Check your request status",
    eventType: "tracking_confirmation",
    sourceId: opts.reference,
  });
}

/**
 * Better Auth email-verification link (best-effort — Better Auth already swallows
 * delivery errors; this only supplies the message body).
 */
export async function sendVerificationEmail(opts: {
  to: string;
  name: string;
  url: string;
}): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "Account security",
    title: "Confirm your email address",
    intro: `Hello ${opts.name},\n\nConfirm your email address to finish setting up your Tensorafrica account.`,
    message: "If you didn’t create this account, you can ignore this email.",
    messageLabel: "Didn’t sign up?",
    cta: { label: "Confirm email address", href: safeHref(opts.url) },
  });

  return queueDelivery({
    to: opts.to,
    subject: "[Tensorafrica] Confirm your email address",
    ...email,
    replyTo: process.env.CONTACT_TO_EMAIL || undefined,
  });
}

// ---------------------------------------------------------------------------
// Product store (Phase 2): orders and support
// ---------------------------------------------------------------------------

/** New product order → staff inbox (payment is arranged offline). */
export async function sendOrderPlacedEmail(order: {
  reference: string;
  title: string;
  buyerName: string;
  buyerEmail: string;
  amount: string;
  currency: string;
  tierName?: string | null;
}): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "New product order",
    title: order.title,
    intro: "A buyer has placed a product order. Payment is arranged offline — fulfil the order to deliver the license key and download.",
    details: [
      { label: "Reference", value: order.reference },
      { label: "Buyer", value: `${order.buyerName} <${order.buyerEmail}>` },
      { label: "Amount", value: `${order.amount} ${order.currency}` },
      ...(order.tierName ? [{ label: "Tier", value: order.tierName }] : []),
    ],
  });

  return queueDelivery({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica] New order: ${order.title}`.slice(0, 200),
    ...email,
  });
}

/** Staff fulfilled the order → buyer gets the license key and download. */
export async function sendOrderFulfilledEmail(order: {
  reference: string;
  title: string;
  buyerName: string;
  buyerEmail: string;
  licenseKey?: string | null;
}): Promise<SendResult> {
  const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
  const email = renderEmail({
    eyebrow: "Order delivered",
    title: order.title,
    intro: `Hello ${order.buyerName},\n\nYour order ${order.reference} has been fulfilled. Your license key and download are available on your order page.`,
    details: [
      { label: "Reference", value: order.reference },
      ...(order.licenseKey ? [{ label: "License key", value: order.licenseKey }] : []),
    ],
    messageLabel: "What happens next",
    message: "Sign in and open your order to copy the license key and download the product. Reply to this email or open a support ticket if anything is missing.",
    cta: { label: "View your order", href: safeHref(`${base}/dashboard/orders`) },
  });

  return queueDelivery({
    to: `${order.buyerName} <${order.buyerEmail}>`,
    subject: `[Tensorafrica] Order delivered · ${order.reference}`.slice(0, 200),
    ...email,
    replyTo: process.env.CONTACT_TO_EMAIL || undefined,
  });
}

/** New support ticket → staff inbox. */
export async function sendSupportTicketEmail(ticket: {
  reference: string;
  subject: string;
  buyerName: string;
  buyerEmail: string;
  context: string;
  body: string;
}): Promise<SendResult> {
  const email = renderEmail({
    eyebrow: "New support ticket",
    title: ticket.subject,
    intro: `${ticket.buyerName} <${ticket.buyerEmail}> opened a support ticket.`,
    details: [
      { label: "Reference", value: ticket.reference },
      { label: "Related to", value: ticket.context },
    ],
    messageLabel: "First message",
    message: ticket.body,
  });

  return queueDelivery({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica] Support ticket ${ticket.reference}: ${ticket.subject}`.slice(0, 200),
    ...email,
    replyTo: ticket.buyerEmail,
  });
}

/** Staff replied to a support ticket → buyer. */
export async function sendSupportReplyEmail(reply: {
  reference: string;
  subject: string;
  to: string;
  toName: string;
  message: string;
  sourceId?: string;
}): Promise<SendResult> {
  const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
  return sendCommunicationEmail({
    to: reply.to,
    name: reply.toName,
    subject: `${reply.subject} · ${reply.reference}`,
    eyebrow: "Support replied",
    messageLabel: "Latest reply",
    message: reply.message,
    reference: reply.reference,
    trackUrl: `${base}/dashboard/support`,
    trackLabel: "Open the ticket",
    eventType: "support_reply",
    sourceId: reply.sourceId,
  });
}
