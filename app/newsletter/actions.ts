"use server";

import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

export type NewsletterSubscribeState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export async function subscribeNewsletter(
  _previous: NewsletterSubscribeState,
  form: FormData,
): Promise<NewsletterSubscribeState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 320) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const limit = rateLimit(`newsletter-subscribe:${email}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return { status: "error", message: "Too many attempts. Please try again later." };
  }

  try {
    await db.newsletterSubscriber.upsert({
      where: { email },
      create: {
        email,
        status: "ACTIVE",
        unsubscribeToken: randomBytes(32).toString("hex"),
      },
      update: {
        status: "ACTIVE",
        subscribedAt: new Date(),
        unsubscribedAt: null,
      },
    });
    return { status: "success", message: "You’re subscribed to Tensorafrica updates." };
  } catch (error) {
    console.error("newsletter: subscriber write failed", error);
    return { status: "error", message: "We couldn’t subscribe you. Please try again." };
  }
}
