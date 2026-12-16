import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/admin-auth";
import { listOrdersForUser } from "@/lib/orders";
import type { OrderStatus } from "@/lib/order-validation";
import { formatPrice } from "@/lib/listing-validation";
import { OrderStatusChip } from "@/components/orders/OrderStatusChip";

export const metadata: Metadata = { title: "Orders" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function OrdersPage() {
  const session = await requireUser();
  const orders = await listOrdersForUser(session.user.id);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Orders & downloads</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Product orders placed on Buy &amp; Sell. Payment is arranged offline; once an order is fulfilled your
            license key and download appear on the order page.
          </p>
        </div>
        <Link
          href="/buy-sell?kind=PRODUCT"
          className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-6 text-[0.95rem] font-medium text-navy transition-colors hover:border-forest hover:text-forest"
        >
          Browse products
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No orders yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy/70">
            When you order a product from the marketplace it shows up here with its status, license key and
            download once delivered.
          </p>
          <Link
            href="/buy-sell?kind=PRODUCT"
            className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => {
            const amount = formatPrice(o.amount, o.currency);
            return (
              <li key={o.id}>
                <Link
                  href={`/dashboard/orders/${o.id}`}
                  className="flex flex-wrap items-center gap-4 border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-navy/10 bg-ivory-200">
                    {o.listing.coverImage ? (
                      <Image src={o.listing.coverImage} alt="" fill sizes="80px" className="object-cover" unoptimized />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-navy/30">
                        {o.listing.title.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs tracking-widest text-navy/60">{o.reference}</p>
                    <h2 className="mt-0.5 truncate text-lg font-semibold">{o.listing.title}</h2>
                    <p className="mt-0.5 text-sm text-navy/60">
                      {o.tierName ? `${o.tierName} · ` : ""}
                      {amount ?? "—"} · Ordered {dateFormat.format(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {o.hasLicense ? (
                      <span className="inline-flex items-center rounded-full border border-forest/40 bg-forest/10 px-2.5 py-1 text-xs font-semibold text-forest">
                        License ready
                      </span>
                    ) : null}
                    {o.hasDownload ? (
                      <span className="inline-flex items-center rounded-full border border-navy/25 bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">
                        Download
                      </span>
                    ) : null}
                    <OrderStatusChip status={o.status as OrderStatus} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
