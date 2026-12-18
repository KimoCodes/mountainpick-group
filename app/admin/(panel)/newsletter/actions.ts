"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { withAdminActionLog } from "@/lib/admin-action-log";
import { db } from "@/lib/db";
import { enqueueEmail, renderEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";

export type NewsletterCampaignState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

function cleanText(form: FormData, key: string): string {
  return String(form.get(key) ?? "").replace(/\r\n?/g, "\n").trim();
}

export async function sendNewsletterCampaign(
  _previous: NewsletterCampaignState,
  form: FormData,
): Promise<NewsletterCampaignState> {
  return withAdminActionLog("sendNewsletterCampaign", async () => {
    const session = await requireAdmin();
    const subject = cleanText(form, "subject");
    const body = cleanText(form, "body");

    if (subject.length < 3 || subject.length > 150) {
      return { status: "error", message: "Use 3-150 characters for the subject." };
    }
    if (body.length < 2 || body.length > 5000) {
      return { status: "error", message: "Use 2-5000 characters for the message." };
    }

    const subscribers = await db.newsletterSubscriber.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, email: true, unsubscribeToken: true },
      orderBy: { subscribedAt: "asc" },
    });
    if (subscribers.length === 0) {
      return { status: "error", message: "There are no active newsletter subscribers." };
    }

    if (
      subscribers.length >= 5 &&
      (form.get("confirmed") !== "on" ||
        form.get("confirmedRecipientCount") !== String(subscribers.length))
    ) {
      return {
        status: "error",
        message: "Confirm the exact subscriber count before sending.",
      };
    }

    const campaign = await db.newsletterCampaign.create({
      data: {
        subject,
        body,
        recipientCount: subscribers.length,
      },
      select: { id: true },
    });

    let queued = 0;
    for (const subscriber of subscribers) {
      const base = (process.env.BETTER_AUTH_URL || siteConfig.url).replace(/\/+$/, "");
      const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribeToken)}`;
      const email = renderEmail({
        eyebrow: "Tensorafrica newsletter",
        title: subject,
        intro: "Hello,",
        messageLabel: "Newsletter",
        message: body,
        unsubscribeUrl,
      });
      const deliveryId = await enqueueEmail({
        to: subscriber.email,
        subject: `[Tensorafrica] ${subject}`.slice(0, 200),
        text: email.text,
        html: email.html,
        replyTo: session.user.email,
        eventType: "newsletter_campaign",
        sourceId: campaign.id,
      });
      if (deliveryId) queued++;
    }

    revalidatePath("/admin/newsletter");
    return {
      status: "success",
      message: `Newsletter campaign created. ${queued} of ${subscribers.length} email${subscribers.length === 1 ? "" : "s"} queued.`,
    };
  });
}
