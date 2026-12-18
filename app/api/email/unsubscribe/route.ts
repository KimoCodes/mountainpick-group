import { db } from "@/lib/db";

function page(message: string, status: number): Response {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe</title></head><body style="font-family:Arial,sans-serif;padding:40px;color:#152d3c;"><h1>${message}</h1></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request): Promise<Response> {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) return page("Invalid unsubscribe link.", 400);

  try {
    const result = await db.emailPreference.updateMany({
      where: { unsubscribeToken: token },
      data: { marketingOptedOutAt: new Date() },
    });
    if (result.count === 0) return page("This unsubscribe link is not valid.", 404);
    return page("You have been unsubscribed from marketing email.", 200);
  } catch {
    console.error("email: unsubscribe update failed");
    return page("The unsubscribe request could not be completed.", 500);
  }
}
