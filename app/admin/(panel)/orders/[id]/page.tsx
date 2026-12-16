import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { requireStaff } from "@/lib/admin-auth";
import { getAdminOrder } from "@/lib/orders";
import { formatPrice } from "@/lib/listing-validation";
import { ORDER_STATUS_LABELS } from "@/lib/order-validation";
import { OrderStatusChip } from "@/components/orders/OrderStatusChip";
import { FulfilForm } from "@/components/orders/FulfilForm";
import { DeliveryForm } from "@/components/orders/DeliveryForm";
import { deleteOrder, removeDownload, setOrderStatus } from "@/app/admin/(panel)/orders/actions";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";

export const metadata: Metadata = { title: "Order" };

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff();
  const order = await getAdminOrder(id);
  if (!order) notFound();

  const amount = formatPrice(order.amount, order.currency);
  const pending = order.status === "PENDING";
  const fulfilled = order.status === "FULFILLED";

  return (
    <>
      <div className="mb-8">
        <Link href="/admin/orders" className="text-sm font-medium text-forest hover:underline">
          ← All orders
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-widest text-navy/60">{order.reference}</p>
            <h1 className="mt-1 text-3xl font-semibold">{order.listing.title}</h1>
            <p className="mt-2 text-navy/70">
              {order.tierName ? `${order.tierName} · ` : ""}
              {amount ?? "—"} · Ordered {dateTimeFormat.format(order.createdAt)}
            </p>
          </div>
          <OrderStatusChip status={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {pending ? (
            <FulfilForm orderId={order.id} defaultLicenseKey={order.licenseKey ?? undefined} defaultStaffNote={order.staffNote ?? undefined} />
          ) : null}

          {fulfilled ? (
            <DeliveryForm orderId={order.id} licenseKey={order.licenseKey ?? ""} staffNote={order.staffNote ?? ""} />
          ) : null}

          {order.status === "CANCELLED" ? (
            <div className="border border-navy/10 bg-white p-5">
              <p className="text-sm text-navy/70">This order was cancelled. Reopen it to resume fulfilment, or delete it.</p>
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
                  <Link href={`/admin/listings/${order.listing.id}`} className="font-medium text-forest underline-offset-4 hover:underline">
                    Edit listing
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-navy/10 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Support tickets</h2>
            </div>
            {order.tickets.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {order.tickets.map((t) => (
                  <li key={t.id}>
                    <Link href={`/admin/support/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 pb-3 last:border-b-0 last:pb-0 hover:underline">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-navy">{t.subject}</span>
                        <span className="font-mono text-xs tracking-widest text-navy/60">{t.reference}</span>
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wide text-navy/60">{t.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-navy/70">No support tickets on this order.</p>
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
                <dt className="text-navy/70">Buyer</dt>
                <dd className="text-right font-medium text-navy">
                  {order.buyerName}
                  <span className="block font-normal text-navy/60">{order.buyerEmail}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Amount</dt>
                <dd className="text-right font-medium text-navy">{amount ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Payment</dt>
                <dd className="text-right font-medium text-navy">Arranged offline</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Ordered</dt>
                <dd className="text-right font-medium text-navy">{dateTimeFormat.format(order.createdAt)}</dd>
              </div>
              {order.fulfilledAt ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Fulfilled</dt>
                  <dd className="text-right font-medium text-navy">{dateTimeFormat.format(order.fulfilledAt)}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {order.downloadUrl ? (
            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Current download</h2>
              <a
                href={order.downloadUrl}
                download
                className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 border border-navy/25 px-4 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Open file
              </a>
              <div className="mt-3">
                <ConfirmFormButton
                  action={removeDownload}
                  confirmMessage="Remove the download from this order?"
                  fields={{ id: order.id }}
                  className="inline-flex min-h-10 items-center justify-center border border-red-800/40 px-4 text-sm font-medium text-red-900 hover:bg-red-50"
                >
                  Remove download
                </ConfirmFormButton>
              </div>
            </div>
          ) : null}

          {pending ? (
            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-sm font-semibold text-navy">Cancel order</h2>
              <p className="mt-2 text-sm text-navy/70">Buyer is notified. You can reopen a cancelled order later.</p>
              <div className="mt-4">
                <ConfirmFormButton
                  action={setOrderStatus}
                  confirmMessage="Cancel this order?"
                  fields={{ id: order.id, status: "CANCELLED" }}
                  className="inline-flex min-h-10 items-center justify-center border border-red-800/40 px-5 text-sm font-medium text-red-900 hover:bg-red-50"
                >
                  Cancel order
                </ConfirmFormButton>
              </div>
            </div>
          ) : null}

          {order.status === "CANCELLED" ? (
            <div className="space-y-4 border border-navy/10 bg-white p-6">
              <div>
                <h2 className="text-sm font-semibold text-navy">Reopen order</h2>
                <div className="mt-3">
                  <ConfirmFormButton
                    action={setOrderStatus}
                    confirmMessage="Reopen this order? It returns to the fulfilment queue."
                    fields={{ id: order.id, status: "PENDING" }}
                    className="inline-flex min-h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy hover:border-forest hover:text-forest"
                  >
                    Reopen as pending
                  </ConfirmFormButton>
                </div>
              </div>
              <div className="border-t border-navy/10 pt-4">
                <h2 className="text-sm font-semibold text-red-900">Delete order</h2>
                <div className="mt-3">
                  <ConfirmFormButton
                    action={deleteOrder}
                    confirmMessage="Permanently delete this cancelled order? This cannot be undone."
                    fields={{ id: order.id }}
                    className="inline-flex min-h-10 items-center justify-center border border-red-800/40 px-5 text-sm font-medium text-red-900 hover:bg-red-50"
                  >
                    Delete order
                  </ConfirmFormButton>
                </div>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
