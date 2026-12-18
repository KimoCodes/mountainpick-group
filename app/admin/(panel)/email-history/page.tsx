import type { Metadata } from "next";
import { ResendEmailButton } from "@/components/admin/ResendEmailButton";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Email history" };

function statusClass(status: string): string {
  if (status === "SENT") return "bg-forest/10 text-forest";
  if (status === "FAILED" || status === "BOUNCED") return "bg-red-100 text-red-800";
  return "bg-gold/20 text-navy";
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase();
}

export default async function EmailHistoryPage() {
  await requireAdmin();
  const deliveries = await db.emailDelivery.findMany({
    orderBy: { createdAt: "desc" },
    take: 250,
    select: {
      id: true,
      to: true,
      subject: true,
      eventType: true,
      sourceId: true,
      status: true,
      attempts: true,
      lastError: true,
      providerError: true,
      providerMessageId: true,
      sentAt: true,
      bouncedAt: true,
      createdAt: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <h1 className="text-2xl font-semibold">Email history</h1>
        <p className="mt-2 max-w-3xl text-sm text-navy/70">
          Durable delivery records for platform email. Provider acceptance does not guarantee inbox delivery.
        </p>
      </div>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        {deliveries.length === 0 ? (
          <p className="text-sm text-navy/70">No email deliveries have been recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/60">
                <tr>
                  <th className="px-3 py-2">Recipient / subject</th>
                  <th className="px-3 py-2">Event</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Attempts</th>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((delivery) => (
                  <tr key={delivery.id} className="border-b border-navy/10 align-top">
                    <td className="max-w-sm px-3 py-3">
                      <p className="break-all font-medium">{delivery.to}</p>
                      <p className="mt-1 text-xs text-navy/70">{delivery.subject}</p>
                      {delivery.providerMessageId ? (
                        <p className="mt-1 break-all text-xs text-navy/50">
                          Provider ID: {delivery.providerMessageId}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-xs text-navy/70">
                      {delivery.eventType || "system"}
                      {delivery.sourceId ? <span className="block break-all">{delivery.sourceId}</span> : null}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusClass(delivery.status)}`}>
                        {statusLabel(delivery.status)}
                      </span>
                      {delivery.lastError || delivery.providerError ? (
                        <p className="mt-2 max-w-xs text-xs text-red-700">
                          {delivery.lastError || delivery.providerError}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">{delivery.attempts}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-navy/60">
                      {(delivery.sentAt ?? delivery.bouncedAt ?? delivery.createdAt).toLocaleString("en-GB", {
                        timeZone: "Africa/Kigali",
                      })}
                    </td>
                    <td className="px-3 py-3">
                      {delivery.status === "FAILED" || delivery.status === "BOUNCED" ? (
                        <ResendEmailButton id={delivery.id} />
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
