import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/admin-auth";
import { getAdminOrderStats, listAdminOrders } from "@/lib/orders";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, hasActiveOrderFilters, parseOrderFilters } from "@/lib/order-validation";
import { formatPrice } from "@/lib/listing-validation";
import { OrderStatusChip } from "@/components/orders/OrderStatusChip";

export const metadata: Metadata = { title: "Orders" };

const inputCls =
  "block w-full border border-navy/30 bg-white px-3 py-2 text-sm text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-navy/70";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const filters = parseOrderFilters(await searchParams);
  const [orders, stats] = await Promise.all([listAdminOrders(filters), getAdminOrderStats()]);

  const statCards = [
    { label: "Total orders", value: stats.total },
    { label: "Awaiting fulfilment", value: stats.pending },
    { label: "Fulfilled", value: stats.fulfilled },
    { label: "Cancelled", value: stats.cancelled },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="text-3xl font-semibold">Orders</h1>
        <p className="mt-1 text-sm text-navy/70">Product orders — fulfil with license key and download, arranged offline.</p>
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
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className={labelCls}>
            Search
          </label>
          <input id="q" name="q" type="search" defaultValue={filters.q} placeholder="Reference, product, buyer, email…" className={`${inputCls} mt-1`} />
        </div>
        <button type="submit" className="inline-flex h-10 items-center justify-center bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700">
          Filter
        </button>
        {hasActiveOrderFilters(filters) ? (
          <Link href="/admin/orders" className="inline-flex h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest">
            Clear
          </Link>
        ) : null}
      </form>

      {orders.length === 0 ? (
        <div className="mt-6 border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">No orders match this filter.</div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => {
            const amount = formatPrice(o.amount, o.currency);
            return (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="block border border-navy/10 bg-white p-4 transition-colors hover:border-forest">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs tracking-widest text-navy/55">{o.reference}</p>
                      <h2 className="mt-0.5 truncate text-base font-semibold">{o.listing.title}</h2>
                      <p className="mt-1 text-sm text-navy/65">
                        {o.buyerName} · {o.buyerEmail}
                      </p>
                      <p className="mt-1 text-sm text-navy/65">
                        {amount ?? "—"}
                        {o.tierName ? ` · ${o.tierName}` : ""} · {dateFormat.format(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {o.ticketCount > 0 ? (
                        <span className="inline-flex items-center rounded-full border border-navy/25 bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">
                          {o.ticketCount} ticket{o.ticketCount === 1 ? "" : "s"}
                        </span>
                      ) : null}
                      {o.hasLicense ? (
                        <span className="inline-flex items-center rounded-full border border-forest/40 bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest">
                          Key
                        </span>
                      ) : null}
                      <OrderStatusChip status={o.status} />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
