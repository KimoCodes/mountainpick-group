import { enqueueEmail, renderEmail } from "@/lib/email";

export type AdminNotificationEventType =
  | "user_registered"
  | "account_deleted"
  | "contact_inquiry"
  | "listing_inquiry"
  | "project_request"
  | "seller_submission"
  | "listing_created"
  | "listing_published"
  | "order_placed"
  | "order_cancelled"
  | "support_ticket_opened"
  | "support_ticket_reply"
  | "proposal_accepted"
  | "proposal_declined"
  | "project_request_reply"
  | "moderation_report";

export type AdminNotificationEvent = {
  type: AdminNotificationEventType;
  actor: string;
  details: Record<string, string>;
  href: string;
  sourceId?: string;
  occurredAt?: Date;
};

const EVENT_LABELS: Record<AdminNotificationEventType, string> = {
  user_registered: "New user registered",
  account_deleted: "Account deleted",
  contact_inquiry: "Contact enquiry submitted",
  listing_inquiry: "Listing enquiry submitted",
  project_request: "Project / custom development request submitted",
  seller_submission: "Seller submission received",
  listing_created: "Listing created",
  listing_published: "Listing published",
  order_placed: "Order placed",
  order_cancelled: "Order cancelled",
  support_ticket_opened: "Support ticket opened",
  support_ticket_reply: "Support ticket reply received",
  proposal_accepted: "Project proposal accepted",
  proposal_declined: "Project proposal declined",
  project_request_reply: "Project request reply received",
  moderation_report: "Moderation report filed",
};

export function formatKigaliTimestamp(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Kigali",
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function renderAdminNotificationEmail(event: AdminNotificationEvent): {
  subject: string;
  text: string;
  html: string;
} {
  const label = EVENT_LABELS[event.type];
  const occurredAt = event.occurredAt ?? new Date();
  const details = [
    { label: "Event", value: label },
    { label: "Who", value: event.actor },
    { label: "Date and time", value: `${formatKigaliTimestamp(occurredAt)} (Africa/Kigali)` },
    ...Object.entries(event.details).map(([label, value]) => ({ label, value })),
  ];
  const email = renderEmail({
    eyebrow: "Admin notification",
    title: label,
    intro: "A Tensorafrica action needs your attention.",
    details,
    cta: { label: "Open in admin dashboard", href: event.href },
  });
  return {
    subject: `[Tensorafrica admin] ${label}`.slice(0, 200),
    ...email,
  };
}

/** Durable, best-effort admin notification. This helper never throws. */
export async function notifyAdminEvent(event: AdminNotificationEvent): Promise<void> {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.CONTACT_TO_EMAIL || "";
  if (!to) {
    console.warn("admin-notifications: ADMIN_NOTIFICATION_EMAIL is not configured");
    return;
  }

  try {
    const rendered = renderAdminNotificationEmail(event);
    const id = await enqueueEmail({
      to,
      subject: rendered.subject,
      text: rendered.text,
      html: rendered.html,
      eventType: event.type,
      sourceId: event.sourceId,
    });
    if (!id) console.error("admin-notifications: notification could not be queued");
  } catch {
    console.error("admin-notifications: notification failed");
  }
}
