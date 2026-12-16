import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import { getAdminTicketStats, listAdminTickets } from "@/lib/support";
import { SUPPORT_STATUSES, SUPPORT_STATUS_LABELS, hasActiveSupportFilters, parseSupportFilters } from "@/lib/support-validation";
import { TicketStatusChip } from "@/components/support/TicketStatusChip";

export const metadata: Metadata = { title: "Support" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function AdminSupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const filters = parseSupportFilters(await searchParams);
  const [tickets, stats] = await Promise.all([listAdminTickets(filters), getAdminTicketStats()]);

  const statCards = [
    { label: "Total tickets", value: stats.total },
    { label: "Open", value: stats.open },
    { label: "Answered", value: stats.answered },
    { label: "Closed", value: stats.closed },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="text-3xl font-semibold">Support tickets</h1>
        <p className="mt-1 text-sm text-navy/70">Buyer questions on orders and products — reply in the thread.</p>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="border border-navy/10 bg-white p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy/60">{s.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-4 border border-navy/10 bg-white p-4">
        <div className="min-w-40">
          <label htmlFor="status" className={labelCls}>
            Status
          </label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={`${inputCls} mt-1`}>
            <option value="">All statuses</option>
            {SUPPORT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {SUPPORT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className={labelCls}>
            Search
          </label>
          <input id="q" name="q" type="search" defaultValue={filters.q} placeholder="Subject, reference, buyer…" className={`${inputCls} mt-1`} />
        </div>
        <button type="submit" className="inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700">
          Filter
        </button>
        {hasActiveSupportFilters(filters) ? (
          <Link href="/admin/support" className="inline-flex h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest">
            Clear
          </Link>
        ) : null}
      </form>

      {tickets.length === 0 ? (
        <div className="mt-6 border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">No tickets match this filter.</div>
      ) : (
        <ul className="mt-6 space-y-3">
          {tickets.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/support/${t.id}`} className="block border border-navy/10 bg-white p-4 transition-colors hover:border-forest">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs tracking-widest text-navy/55">{t.reference}</p>
                    <h2 className="mt-0.5 truncate text-base font-semibold">{t.subject}</h2>
                    <p className="mt-1 text-sm text-navy/65">
                      {t.buyerName} · {t.buyerEmail}
                    </p>
                    <p className="mt-1 text-sm text-navy/65">
                      {t.orderReference ? `Order ${t.orderReference}` : t.listingTitle ?? "General"} · Updated {timeFormat.format(t.updatedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {t.needsStaffReply ? (
                      <span className="inline-flex items-center rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-navy">Needs reply</span>
                    ) : null}
                    {t.unreadFromStaff > 0 ? (
                      <span className="inline-flex items-center rounded-full border border-forest/40 bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest">
                        {t.unreadFromStaff} unread
                      </span>
                    ) : null}
                    <TicketStatusChip status={t.status} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
