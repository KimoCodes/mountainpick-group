import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { listTicketsForUser } from "@/lib/support";
import { TicketStatusChip } from "@/components/support/TicketStatusChip";

export const metadata: Metadata = { title: "Support" };

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function SupportPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await requireUser();
  const { q = "" } = await searchParams;
  const tickets = await listTicketsForUser(session.user.id);
  const needle = q.trim().toLowerCase();
  const filtered = needle
    ? tickets.filter((t) => t.subject.toLowerCase().includes(needle) || t.reference.toLowerCase().includes(needle))
    : tickets;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Support</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Questions and problems on your orders and products. Our team replies in the thread — you will see it
            here and by email.
          </p>
        </div>
        <Link
          href="/dashboard/support/new"
          className="inline-flex min-h-12 items-center justify-center bg-navy px-6 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          New ticket
        </Link>
      </div>

      {tickets.length > 0 ? (
        <form className="mb-6" action="/dashboard/support" method="get">
          <label htmlFor="q" className="text-sm font-medium text-navy/70">
            Search tickets
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Subject or reference…"
            className="mt-1.5 block w-full max-w-md border border-navy/30 bg-white px-4 py-2.5 text-base text-navy"
          />
        </form>
      ) : null}

      {tickets.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No tickets yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy/70">
            If something is wrong with an order or a product, open a ticket and the team will get back to you in
            this thread.
          </p>
          <Link
            href="/dashboard/support/new"
            className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Open a ticket
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No tickets match “{q}”</h2>
          <Link href="/dashboard/support" className="mt-4 inline-block text-sm font-medium text-forest underline-offset-4 hover:underline">
            Clear search
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((t) => (
            <li key={t.id}>
              <Link
                href={`/dashboard/support/${t.id}`}
                className="flex flex-wrap items-center gap-4 border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-semibold">{t.subject}</h2>
                    {t.unreadFromStaff ? (
                      <span className="inline-flex items-center rounded-full bg-gold px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide text-navy">
                        New reply
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 font-mono text-xs tracking-widest text-navy/60">{t.reference}</p>
                  <p className="mt-1 text-sm text-navy/60">
                    {t.orderReference ? `Order ${t.orderReference}` : t.listingTitle ? t.listingTitle : "General"}
                    {" · "}
                    Updated {timeFormat.format(t.updatedAt)}
                  </p>
                </div>
                <TicketStatusChip status={t.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
