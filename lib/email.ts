import nodemailer from "nodemailer";
import type { CleanEnquiry } from "@/lib/contact-validation";
import type { CleanListingInquiry } from "@/lib/listing-validation";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";

export type SendResult = "sent" | "not_configured" | "failed";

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
export async function deliverEmail({ to, subject, text, html, replyTo }: Delivery): Promise<SendResult> {
  if (!to) return "not_configured";

  const provider = process.env.EMAIL_PROVIDER?.toLowerCase();
  const preferResend =
    provider === "resend" || (provider !== "smtp" && resendConfigured());

  if (preferResend && resendConfigured()) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (!apiKey || !from) return "not_configured";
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
        return "failed";
      }
      return "sent";
    } catch {
      console.error("email: delivery request failed");
      return "failed";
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
      await transport.sendMail({
        from: brandedFrom(process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.CONTACT_TO_EMAIL || to),
        to,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
        html,
      });
      return "sent";
    } catch {
      console.error("email: SMTP delivery failed"); // no personal data logged
      return "failed";
    }
  }

  return "not_configured";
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
    const result = await deliverEmail({
      to: row.to,
      subject: row.subject,
      text: row.text,
      html: row.html,
      replyTo: row.replyTo ?? undefined,
    });

    const attempt = row.attempts + 1;
    if (result === "sent") {
      await db.$transaction([
        db.emailDelivery.update({
          where: { id: row.id },
          data: {
            status: "SENT",
            attempts: attempt,
            leaseUntil: null,
            lastError: null,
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
    const error = result === "not_configured" ? "Email provider is not configured" : "Email provider delivery failed";
    await db.$transaction([
      db.emailDelivery.update({
        where: { id: row.id },
        data: {
          status: terminal ? "FAILED" : "PENDING",
          attempts: attempt,
          leaseUntil: null,
          nextAttemptAt: terminal ? new Date() : new Date(Date.now() + retryDelayMs(attempt)),
          lastError: error,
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
  const email = renderEmail({
    eyebrow: "We received your message",
    title: "Your request is in our inbox",
    intro: `Hello ${opts.name},\n\nThank you for sending ${opts.received}. We’ll review it and follow up using this email address.`,
    details: [{ label: "Tracking code", value: opts.reference }],
    messageLabel: "Keep this code",
    message: "Use your tracking code together with the email address you submitted to check for updates.",
    cta: { label: "Check your request status", href: trackUrl },
  });

  return queueDelivery({
    to: opts.to,
    subject: `[Tensorafrica] We received your request · ${opts.reference}`.slice(0, 200),
    ...email,
    replyTo: process.env.CONTACT_TO_EMAIL || undefined,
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
    subject: `[Tensorafrica] Support ticket: ${ticket.subject}`.slice(0, 200),
    ...email,
  });
}

/** Staff replied to a support ticket → buyer. */
export async function sendSupportReplyEmail(reply: {
  reference: string;
  subject: string;
  to: string;
  toName: string;
  excerpt: string;
}): Promise<SendResult> {
  const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
  const email = renderEmail({
    eyebrow: "Support replied",
    title: reply.subject,
    intro: `Hello ${reply.toName},\n\nThe Tensorafrica team replied to your support ticket ${reply.reference}.`,
    messageLabel: "Latest reply",
    message: reply.excerpt,
    cta: { label: "Open the ticket", href: safeHref(`${base}/dashboard/support`) },
  });

  return queueDelivery({
    to: reply.to,
    subject: `[Tensorafrica] Support reply · ${reply.reference}`.slice(0, 200),
    ...email,
    replyTo: process.env.CONTACT_TO_EMAIL || undefined,
  });
}
