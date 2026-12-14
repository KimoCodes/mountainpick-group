import nodemailer from "nodemailer";
import type { CleanEnquiry } from "@/lib/contact-validation";
import type { CleanListingInquiry } from "@/lib/listing-validation";

export type SendResult = "sent" | "not_configured" | "failed";

type Delivery = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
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

/**
 * Single delivery path used by all platform emails. Order: SMTP (Brevo et al.) first,
 * then the Resend REST API. Credentials come only from server environment variables.
 */
async function deliver({ to, subject, text, replyTo }: Delivery): Promise<SendResult> {
  if (!to) return "not_configured";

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
        from: process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.CONTACT_TO_EMAIL || to,
        to,
        ...(replyTo ? { replyTo } : {}),
        subject,
        text,
      });
      return "sent";
    } catch {
      console.error("email: SMTP delivery failed"); // no personal data logged
      return "failed";
    }
  }

  if (resendConfigured()) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (!apiKey || !from) return "not_configured";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], ...(replyTo ? { reply_to: replyTo } : {}), subject, text }),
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

  return "not_configured";
}

/** Sends via the Resend REST API or SMTP. Credentials come only from server environment variables. */
export async function sendEnquiryEmail(e: CleanEnquiry): Promise<SendResult> {
  const text = [
    `Name: ${e.name}`,
    `Organisation: ${e.organisation || "(not provided)"}`,
    `Email: ${e.email}`,
    `Category: ${e.category}`,
    ...(e.project ? [`Project: /projects/${e.project}`] : []),
    `Subject: ${e.subject}`,
    "",
    e.message,
  ].join("\n");

  return deliver({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica enquiry] ${e.category}: ${e.subject}`.slice(0, 200),
    text,
    replyTo: e.email,
  });
}

/** Notification email for a buy & sell listing inquiry (the message is already stored in the database). */
export async function sendListingInquiryEmail(
  inquiry: CleanListingInquiry,
  listing: { title: string; slug: string },
): Promise<SendResult> {
  const text = [
    `Listing: ${listing.title}`,
    `URL: /buy-sell/${listing.slug}`,
    "",
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || "(not provided)"}`,
    "",
    inquiry.message,
  ].join("\n");

  return deliver({
    to: process.env.CONTACT_TO_EMAIL || "",
    subject: `[Tensorafrica listing inquiry] ${listing.title}`.slice(0, 200),
    text,
    replyTo: inquiry.email,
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
  /** One line describing what was received, e.g. `your inquiry about "IM system"`. */
  received: string;
  /** Path of the lookup page, e.g. "/track" or "/sell/status". */
  trackPath: string;
}): Promise<SendResult> {
  const base = (process.env.BETTER_AUTH_URL || "").replace(/\/+$/, "");
  const text = [
    `Hello ${opts.name},`,
    "",
    `We have received ${opts.received}.`,
    "",
    `Your tracking code: ${opts.reference}`,
    "",
    "Check the status any time at:",
    `${base}${opts.trackPath}`,
    "",
    "Enter the tracking code together with this email address. We will reply to this",
    "address when there is an update.",
    "",
    "— Tensorafrica",
  ].join("\n");

  return deliver({
    to: opts.to,
    subject: `[Tensorafrica] Received — tracking code ${opts.reference}`.slice(0, 200),
    text,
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
  const text = [
    `Hello ${opts.name},`,
    "",
    "Confirm your email address to finish setting up your Tensorafrica account:",
    "",
    opts.url,
    "",
    "If you did not create this account, you can ignore this message.",
    "",
    "— Tensorafrica",
  ].join("\n");

  return deliver({
    to: opts.to,
    subject: "[Tensorafrica] Verify your email address".slice(0, 200),
    text,
    replyTo: process.env.CONTACT_TO_EMAIL || undefined,
  });
}
