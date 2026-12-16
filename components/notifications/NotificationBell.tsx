"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { markAllRead, markRead } from "@/app/dashboard/notifications/actions";

type Item = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  read: boolean;
  createdAt: string;
};

/**
 * Header bell. Fetches /api/notifications after mount so public pages stay
 * static; hides itself when signed out (401) or when the feed fails.
 */
export function NotificationBell({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Item[] | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/notifications", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setUnread(data.unread ?? 0);
        setItems(data.items ?? []);
      })
      .catch(() => {
        /* signed out or offline — keep the bell hidden */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Nothing to show until we know the visitor is signed in.
  if (items === null) return null;

  const openItem = async (item: Item) => {
    setOpen(false);
    if (!item.read) {
      const form = new FormData();
      form.set("id", item.id);
      await markRead(form);
      setUnread((n) => Math.max(0, n - 1));
      setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, read: true } : i)) ?? list);
    }
  };

  const onMarkAll = async () => {
    await markAllRead();
    setUnread(0);
    setItems((list) => list?.map((i) => ({ ...i, read: true })) ?? list);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label={unread > 0 ? `Notifications (${unread} unread)` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
          overlay ? "text-ivory/90 hover:bg-ivory/10 hover:text-ivory" : "text-navy hover:bg-navy/10"
        }`}
      >
        <Bell aria-hidden="true" className="h-5 w-5" />
        {unread > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-700 px-1 text-[0.6rem] font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-11 z-50 w-80 border border-navy/10 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-navy/10 px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 ? (
              <button type="button" onClick={onMarkAll} className="text-xs font-medium text-forest hover:underline">
                Mark all read
              </button>
            ) : null}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <li className="px-4 py-6 text-sm text-navy/60">No notifications yet.</li>
            ) : (
              items.map((item) => (
                <li key={item.id} className="border-b border-navy/5 last:border-0">
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={() => void openItem(item)}
                      className={`block px-4 py-3 text-sm transition-colors hover:bg-ivory ${item.read ? "text-navy/70" : "font-medium text-navy"}`}
                    >
                      <span className="block">{item.title}</span>
                      {item.body ? <span className="mt-0.5 block text-xs font-normal text-navy/60">{item.body}</span> : null}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void openItem(item)}
                      className={`block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-ivory ${item.read ? "text-navy/70" : "font-medium text-navy"}`}
                    >
                      <span className="block">{item.title}</span>
                      {item.body ? <span className="mt-0.5 block text-xs font-normal text-navy/60">{item.body}</span> : null}
                    </button>
                  )}
                </li>
              ))
            )}
          </ul>
          <div className="border-t border-navy/10 px-4 py-2.5">
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="text-xs font-medium text-forest hover:underline">
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
