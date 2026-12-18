import { timingSafeEqual } from "node:crypto";
import { processEmailQueue } from "@/lib/email";

function authorized(request: Request): boolean {
  const expected = process.env.EMAIL_QUEUE_SECRET || process.env.CRON_SECRET;
  if (!expected) return false;
  const provided =
    request.headers.get("x-email-queue-secret") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

async function handle(request: Request): Promise<Response> {
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await processEmailQueue();
    return Response.json(result);
  } catch {
    console.error("email: queue worker failed");
    return Response.json({ error: "Queue processing failed" }, { status: 500 });
  }
}

export async function GET(request: Request): Promise<Response> {
  return handle(request);
}

export async function POST(request: Request): Promise<Response> {
  return handle(request);
}
