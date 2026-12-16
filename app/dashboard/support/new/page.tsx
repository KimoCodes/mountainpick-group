import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { NewTicketForm } from "@/components/support/NewTicketForm";

export const metadata: Metadata = { title: "New ticket" };

/** Resolve context from ?orderId= / ?listingId= so the ticket is linked to the right order or product. */
async function loadContext(userId: string, searchParams: { orderId?: string; listingId?: string }) {
  if (searchParams.orderId) {
    const order = await db.order.findFirst({
      where: { id: searchParams.orderId, buyerId: userId },
      select: { id: true, listing: { select: { title: true } } },
    });
    if (!order) notFound();
    return { orderId: order.id, listingId: undefined as string | undefined, label: `Order for ${order.listing.title}` };
  }
  if (searchParams.listingId) {
    const listing = await db.listing.findFirst({ where: { id: searchParams.listingId }, select: { title: true } });
    if (!listing) notFound();
    return { orderId: undefined as string | undefined, listingId: searchParams.listingId, label: listing.title };
  }
  return { orderId: undefined as string | undefined, listingId: undefined as string | undefined, label: "General question" };
}

export default async function NewTicketPage({ searchParams }: { searchParams: Promise<{ orderId?: string; listingId?: string }> }) {
  const session = await requireUser();
  const params = await searchParams;
  const context = await loadContext(session.user.id, params);

  return (
    <>
      <Link href="/dashboard/support" className="text-sm font-medium text-forest hover:underline">
        ← All tickets
      </Link>
      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-semibold">Open a ticket</h1>
        <p className="mt-2 max-w-2xl text-navy/70">
          Tell us what is going on and the team will reply in this thread. Please do not open a ticket for general
          enquiries — use the contact page instead.
        </p>
      </div>
      <div className="max-w-2xl">
        <NewTicketForm orderId={context.orderId} listingId={context.listingId} contextLabel={context.label} />
      </div>
    </>
  );
}
