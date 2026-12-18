import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

function authorized(request: Request): boolean {
  const expected = process.env.EMAIL_BOUNCE_SECRET;
  if (!expected) return false;
  const provided = request.headers.get("x-email-bounce-secret") ?? "";
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request): Promise<Response> {
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const payload = await request.json() as Record<string, unknown>;
    const event = readString(payload.event).toLowerCase();
    if (event !== "hard_bounce" && event !== "soft_bounce" && event !== "bounce") {
      return Response.json({ ignored: true });
    }

    const providerMessageId =
      readString(payload["message-id"]) ||
      readString(payload.messageId) ||
      readString(payload.id);
    if (!providerMessageId) return Response.json({ error: "Missing message ID" }, { status: 400 });

    const reason =
      readString(payload.reason) ||
      readString(payload.error) ||
      readString(payload.response);
    const result = await db.emailDelivery.updateMany({
      where: { providerMessageId },
      data: {
        status: "BOUNCED",
        bouncedAt: new Date(),
        providerError: reason || "Provider reported a bounce",
      },
    });
    return Response.json({ updated: result.count });
  } catch (error) {
    console.error("email: bounce webhook failed", error);
    return Response.json({ error: "Bounce webhook failed" }, { status: 500 });
  }
}
