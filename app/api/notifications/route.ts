import { NextResponse } from "next/server";
import { getSession } from "@/lib/admin-auth";
import { countUnreadNotifications, listNotifications } from "@/lib/notifications";

/**
 * JSON feed for the header bell (client component). Returns 401 when signed
 * out so the bell can hide itself; pages stay static because this runs only
 * when the browser fetches it.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const [unread, items] = await Promise.all([
    countUnreadNotifications(session.user.id),
    listNotifications(session.user.id, 15),
  ]);
  return NextResponse.json({ unread, items });
}
