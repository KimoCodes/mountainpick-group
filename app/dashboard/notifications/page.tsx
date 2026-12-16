import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { listNotifications } from "@/lib/notifications";
import { markAllRead, markRead } from "./actions";

export const metadata: Metadata = { title: "Notifications" };

const TYPE_LABELS: Record<string, string> = {
  system: "System",
  request: "Request",
  reply: "Reply",
  message: "Message",
  collaboration: "Collaboration",
};

function timeAgo(date: Date): string {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function NotificationsPage() {
  const session = await requireUser();
  const items = await listNotifications(session.user.id, 100);
  const unread = items.filter((i) => !i.read).length;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Notifications</h1>
          <p className="mt-2 text-navy/70">
            {unread > 0 ? `${unread} unread.` : "You are all caught up."}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {unread > 0 ? (
            <form action={markAllRead}>
              <button type="submit" className="text-sm font-medium text-forest hover:underline">
                Mark all as read
              </button>
            </form>
          ) : null}
          <Link href="/dashboard" className="text-sm font-medium text-navy/70 hover:text-forest">
            ← Dashboard
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="border border-navy/10 bg-white px-6 py-12 text-center text-navy/60">
          No notifications yet. Updates on your requests, replies and messages will appear here.
        </div>
      ) : (
        <ul className="divide-y divide-navy/10 border border-navy/10 bg-white">
          {items.map((item) => (
            <li key={item.id} className={`px-5 py-4 ${item.read ? "" : "bg-gold/10"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-sm ${item.read ? "text-navy/80" : "font-semibold text-navy"}`}>
                    {item.title}
                    {item.read ? null : (
                      <span className="ml-2 inline-block h-2 w-2 rounded-full bg-forest align-middle" aria-label="Unread" />
                    )}
                  </p>
                  {item.body ? <p className="mt-1 text-sm text-navy/70">{item.body}</p> : null}
                  <p className="mt-1.5 text-xs text-navy/50">
                    <span className="rounded-full border border-navy/15 px-2 py-0.5 font-medium uppercase tracking-wide">
                      {TYPE_LABELS[item.type] ?? item.type}
                    </span>
                    <span className="ml-2">{timeAgo(item.createdAt)}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-sm">
                  {item.href ? (
                    <Link href={item.href} className="font-medium text-forest hover:underline">
                      Open
                    </Link>
                  ) : null}
                  {item.read ? null : (
                    <form action={markRead}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="text-navy/60 hover:text-navy hover:underline">
                        Mark read
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
