import type { Metadata } from "next";
import { NewsletterCampaignForm } from "@/components/admin/NewsletterCampaignForm";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Newsletter" };

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").toLowerCase();
}

export default async function AdminNewsletterPage() {
  await requireAdmin();
  const [subscribers, campaigns, deliveries] = await Promise.all([
    db.newsletterSubscriber.findMany({
      orderBy: [{ status: "asc" }, { subscribedAt: "desc" }],
      select: {
        id: true,
        email: true,
        status: true,
        subscribedAt: true,
        unsubscribedAt: true,
      },
    }),
    db.newsletterCampaign.findMany({
      orderBy: { sentAt: "desc" },
      take: 50,
      select: {
        id: true,
        subject: true,
        body: true,
        recipientCount: true,
        sentAt: true,
      },
    }),
    db.emailDelivery.findMany({
      where: { eventType: "newsletter_campaign" },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        sourceId: true,
        to: true,
        status: true,
        attempts: true,
        lastError: true,
        createdAt: true,
      },
    }),
  ]);

  const activeSubscriberCount = subscribers.filter((subscriber) => subscriber.status === "ACTIVE").length;

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold">Newsletter</h1>
        <p className="mt-2 max-w-3xl text-sm text-navy/70">
          Manage newsletter subscribers and send queued campaigns to active subscribers.
        </p>
      </div>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Send a campaign</h2>
        <p className="mt-2 text-sm text-navy/70">
          {activeSubscriberCount} active subscriber{activeSubscriberCount === 1 ? "" : "s"}.
        </p>
        <NewsletterCampaignForm activeSubscriberCount={activeSubscriberCount} />
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Campaign history</h2>
        {campaigns.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No newsletter campaigns have been sent yet.</p>
        ) : (
          <div className="mt-5 space-y-4">
            {campaigns.map((campaign) => {
              const campaignDeliveries = deliveries.filter((delivery) => delivery.sourceId === campaign.id);
              const accepted = campaignDeliveries.filter((delivery) => delivery.status === "SENT").length;
              const failed = campaignDeliveries.filter((delivery) => delivery.status === "FAILED").length;
              return (
                <article key={campaign.id} className="border border-navy/15 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">{campaign.subject}</h3>
                      <p className="mt-1 text-xs text-navy/60">
                        {campaign.recipientCount} recipient{campaign.recipientCount === 1 ? "" : "s"} ·{" "}
                        {campaign.sentAt.toLocaleString("en-GB", { timeZone: "Africa/Kigali" })} (Africa/Kigali)
                      </p>
                    </div>
                    <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold">
                      {accepted} provider accepted · {failed} failed
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{campaign.body}</p>
                  <p className="mt-3 text-xs text-navy/60">
                    Provider acceptance means the email service queued the message. It does not guarantee inbox delivery.
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Subscribers</h2>
        {subscribers.length === 0 ? (
          <p className="mt-4 text-sm text-navy/70">No newsletter subscribers yet.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/60">
                <tr>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id} className="border-b border-navy/10">
                    <td className="px-3 py-3">{subscriber.email}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          subscriber.status === "ACTIVE" ? "bg-forest/10 text-forest" : "bg-navy/10 text-navy/70"
                        }`}
                      >
                        {statusLabel(subscriber.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-navy/60">
                      {(subscriber.unsubscribedAt ?? subscriber.subscribedAt).toLocaleString("en-GB", {
                        timeZone: "Africa/Kigali",
                      })}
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
