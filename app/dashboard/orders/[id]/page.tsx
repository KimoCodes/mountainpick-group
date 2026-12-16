import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Download, KeyRound } from "lucide-react";
import { requireUser } from "@/lib/admin-auth";
import { getOrderForUser } from "@/lib/orders";
import { formatPrice } from "@/lib/listing-validation";
import { ORDER_STATUS_LABELS } from "@/lib/order-validation";
import { OrderStatusChip } from "@/components/orders/OrderStatusChip";
import { TicketStatusChip } from "@/components/support/TicketStatusChip";
import { cancelOrder } from "@/app/dashboard/orders/actions";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";

export const metadata: Metadata = { title: "Order" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser();
  const order = await getOrderForUser(session.user.id, id);
  if (!order) notFound();

  const amount = formatPrice(order.amount, order.currency);
  const fulfilled = order.status === "FULFILLED";

  return (
    <>
      <div className="mb-8">
        <Link href="/dashboard/orders" className="text-sm font-medium text-forest hover:underline">
          ← All orders
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-widest text-navy/60">{order.reference}</p>
            <h1 className="mt-1 text-3xl font-semibold">{order.listing.title}</h1>
            <p className="mt-2 text-navy/70">
              {order.tierName ? `${order.tierName} · ` : ""}
              {amount ?? "—"} · Ordered {dateFormat.format(order.createdAt)}
            </p>
          </div>
          <OrderStatusChip status={order.status} />
        </div>
      </div>

      {order.status === "PENDING" ? (
        <p role="note" className="mb-6 border-l-4 border-gold bg-ivory-200 px-5 py-4 text-sm leading-relaxed text-navy/85">
          We have received your order and will arrange payment with you offline. Once fulfilled, your license key
          and download appear below.
        </p>
      ) : null}
      {order.status === "CANCELLED" ? (
        <p role="note" className="mb-6 border-l-4 border-navy/30 bg-ivory-200 px-5 py-4 text-sm leading-relaxed text-navy/85">
          This order was cancelled. You can order again from the product page if you change your mind.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {fulfilled ? (
            <div className="border border-forest/40 bg-forest/5 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
                <KeyRound aria-hidden="true" className="h-5 w-5 text-forest" />
                Your license
              </h2>
              {order.licenseKey ? (
                <p className="mt-3 break-all border border-navy/15 bg-white px-4 py-3 font-mono text-sm text-navy">
                  {order.licenseKey}
                </p>
              ) : (
                <p className="mt-3 text-sm text-navy/70">No license key was issued for this order — contact support if you expected one.</p>
              )}
              {order.downloadUrl ? (
                <a
                  href={order.downloadUrl}
                  download
                  className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 bg-forest px-6 text-sm font-medium text-ivory transition-colors hover:bg-forest/90"
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download product
                </a>
              ) : (
                <p className="mt-4 text-sm text-navy/70">No download file was attached to this order.</p>
              )}
              {order.fulfilledAt ? (
                <p className="mt-3 text-xs text-navy/60">Delivered {dateTimeFormat.format(order.fulfilledAt)}</p>
              ) : null}
            </div>
          ) : null}

          <div className="border border-navy/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Product</h2>
            <div className="mt-4 flex items-start gap-4">
              {order.listing.coverImage ? (
                <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-navy/10 bg-ivory-200">
                  <Image src={order.listing.coverImage} alt="" fill sizes="96px" className="object-cover" unoptimized />
                </div>
              ) : null}
              <div>
                <p className="font-medium text-navy">{order.listing.title}</p>
                {order.listing.version ? <p className="mt-0.5 text-sm text-navy/70">Version {order.listing.version}</p> : null}
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  <Link href={`/buy-sell/${order.listing.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                    Product page
                  </Link>
                  {order.listing.demoUrl ? (
                    <a
                      href={order.listing.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-forest underline-offset-4 hover:underline"
                    >
                      Try the demo ↗
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
            {order.listing.licenseTerms ? (
              <div className="mt-5 border-t border-navy/10 pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">License terms</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-navy/75">{order.listing.licenseTerms}</p>
              </div>
            ) : null}
          </div>

          <div className="border border-navy/10 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Support</h2>
              <Link
                href={`/dashboard/support/new?orderId=${order.id}`}
                className="text-sm font-medium text-forest underline-offset-4 hover:underline"
              >
                Open a ticket
              </Link>
            </div>
            {order.tickets.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {order.tickets.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/dashboard/support/${t.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 pb-3 last:border-b-0 last:pb-0 hover:underline"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-navy">{t.subject}</span>
                        <span className="font-mono text-xs tracking-widest text-navy/60">{t.reference}</span>
                      </span>
                      <TicketStatusChip status={t.status as "OPEN" | "ANSWERED" | "CLOSED"} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-navy/70">No support tickets on this order yet.</p>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="border border-navy/10 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Order details</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Status</dt>
                <dd className="text-right font-medium text-navy">{ORDER_STATUS_LABELS[order.status]}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Amount</dt>
                <dd className="text-right font-medium text-navy">{amount ?? "—"}</dd>
              </div>
              {order.tierName ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Tier</dt>
                  <dd className="text-right font-medium text-navy">{order.tierName}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Payment</dt>
                <dd className="text-right font-medium text-navy">Arranged offline</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Ordered</dt>
                <dd className="text-right font-medium text-navy">{dateTimeFormat.format(order.createdAt)}</dd>
              </div>
            </dl>
          </div>

          {order.status === "PENDING" ? (
            <div className="border border-red-800/25 bg-white p-6">
              <h2 className="text-sm font-semibold text-red-900">Cancel order</h2>
              <p className="mt-2 text-sm text-navy/70">
                Changed your mind? Cancel while the order is still awaiting fulfilment.
              </p>
              <div className="mt-4">
                <ConfirmFormButton
                  action={cancelOrder}
                  confirmMessage="Cancel this order? This cannot be undone."
                  fields={{ id: order.id }}
                  className="inline-flex min-h-10 items-center justify-center border border-red-800/40 px-5 text-sm font-medium text-red-900 hover:bg-red-50"
                >
                  Cancel order
                </ConfirmFormButton>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
