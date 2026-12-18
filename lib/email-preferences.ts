import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";

export type EmailPreferences = {
  generalUpdatesOptedOut: boolean;
  newsletterOptedOut: boolean;
};

export async function getEmailPreferences(userId: string): Promise<EmailPreferences> {
  if (!userId) return { generalUpdatesOptedOut: false, newsletterOptedOut: false };
  const preference = await db.emailPreference.findUnique({
    where: { userId },
    select: {
      generalUpdatesOptedOutAt: true,
      marketingOptedOutAt: true,
    },
  });
  return {
    generalUpdatesOptedOut: Boolean(preference?.generalUpdatesOptedOutAt),
    newsletterOptedOut: Boolean(preference?.marketingOptedOutAt),
  };
}

export async function updateEmailPreferences(
  userId: string,
  preferences: EmailPreferences,
): Promise<void> {
  const now = new Date();
  await db.emailPreference.upsert({
    where: { userId },
    create: {
      userId,
      unsubscribeToken: randomBytes(32).toString("hex"),
      generalUpdatesOptedOutAt: preferences.generalUpdatesOptedOut ? now : null,
      marketingOptedOutAt: preferences.newsletterOptedOut ? now : null,
    },
    update: {
      generalUpdatesOptedOutAt: preferences.generalUpdatesOptedOut ? now : null,
      marketingOptedOutAt: preferences.newsletterOptedOut ? now : null,
    },
  });
}
