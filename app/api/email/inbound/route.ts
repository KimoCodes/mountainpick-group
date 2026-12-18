import { timingSafeEqual } from "node:crypto";
import { linkInboundEmail } from "@/lib/email-inbound";

function authorized(request: Request): boolean {
  const expected = process.env.EMAIL_INBOUND_SECRET;
  if (!expected) return false;
  const provided = request.headers.get("x-email-inbound-secret") ?? "";
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

export async function POST(request: Request): Promise<Response> {
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const payload = await request.json() as {
      providerMessageId?: unknown;
      fromEmail?: unknown;
      subject?: unknown;
      body?: unknown;
    };
    const providerMessageId = typeof payload.providerMessageId === "string" ? payload.providerMessageId.trim() : "";
    const fromEmail = typeof payload.fromEmail === "string" ? payload.fromEmail.trim() : "";
    const subject = typeof payload.subject === "string" ? payload.subject.trim() : "";
    const body = typeof payload.body === "string" ? payload.body.trim() : "";
    if (!providerMessageId || !fromEmail || !subject || !body) {
      return Response.json({ error: "Missing inbound email fields" }, { status: 400 });
    }

    const result = await linkInboundEmail({ providerMessageId, fromEmail, subject, body });
    return Response.json(result);
  } catch (error) {
    console.error("email: inbound webhook failed", error);
    return Response.json({ error: "Inbound webhook failed" }, { status: 500 });
  }
}
