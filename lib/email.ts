import type { CleanEnquiry } from "@/lib/contact-validation";
import type { CleanListingInquiry } from "@/lib/listing-validation";

export type SendResult = "sent" | "not_configured" | "failed";

/** Sends via the Resend REST API. Credentials come only from server environment variables. */
export async function sendEnquiryEmail(e: CleanEnquiry): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) return "not_configured";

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

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: e.email,
        subject: `[Mountainpick enquiry] ${e.category}: ${e.subject}`.slice(0, 200),
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`contact: email provider responded ${res.status}`); // no personal data logged
      return "failed";
    }
    return "sent";
  } catch {
    console.error("contact: email delivery request failed");
    return "failed";
  }
}

/** Notification email for a buy & sell listing inquiry (the message is already stored in the database). */
export async function sendListingInquiryEmail(
  inquiry: CleanListingInquiry,
  listing: { title: string; slug: string },
): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) return "not_configured";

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

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: inquiry.email,
        subject: `[Mountainpick listing inquiry] ${listing.title}`.slice(0, 200),
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`listing-inquiry: email provider responded ${res.status}`); // no personal data logged
      return "failed";
    }
    return "sent";
  } catch {
    console.error("listing-inquiry: email delivery request failed");
    return "failed";
  }
}
