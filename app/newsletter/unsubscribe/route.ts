import { db } from "@/lib/db";

function page(message: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newsletter unsubscribe</title></head><body style="font-family:Arial,sans-serif;padding:40px;color:#152d3c;"><h1>${message}</h1></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request): Promise<Response> {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) return page("Invalid unsubscribe link.", 400);

  try {
    const result = await db.newsletterSubscriber.updateMany({
      where: { unsubscribeToken: token, status: "ACTIVE" },
      data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
    });
    if (result.count === 0) {
      const exists = await db.newsletterSubscriber.findUnique({
        where: { unsubscribeToken: token },
        select: { id: true },
      });
      if (!exists) return page("This unsubscribe link is not valid.", 404);
    }
    return page("You have been unsubscribed from Tensorafrica newsletters.", 200);
  } catch (error) {
    console.error("newsletter: unsubscribe update failed", error);
    return page("The unsubscribe request could not be completed.", 500);
  }
}
