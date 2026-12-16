import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/admin-auth";
import { getTicketForUser } from "@/lib/support";
import { TicketStatusChip } from "@/components/support/TicketStatusChip";
import { TicketThread } from "@/components/support/TicketThread";
import { TicketReadMarker } from "@/components/support/TicketReadMarker";
import { setTicketStatus } from "@/app/dashboard/support/actions";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";

export const metadata: Metadata = { title: "Ticket" };

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireUser();
  const ticket = await getTicketForUser(session.user.id, id);
  if (!ticket) notFound();

  const closed = ticket.status === "CLOSED";

  return (
    <>
      <div className="mb-8">
        <Link href="/dashboard/support" className="text-sm font-medium text-forest hover:underline">
          ← All tickets
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-widest text-navy/60">{ticket.reference}</p>
            <h1 className="mt-1 text-3xl font-semibold">{ticket.subject}</h1>
            <p className="mt-2 text-navy/70">
              Opened {timeFormat.format(ticket.createdAt)} · Last update {timeFormat.format(ticket.updatedAt)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TicketStatusChip status={ticket.status} />
            {closed ? (
              <ConfirmFormButton
                action={setTicketStatus}
                confirmMessage="Reopen this ticket? The team will see your reply again."
                fields={{ id: ticket.id, status: "OPEN" }}
                className="inline-flex min-h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy hover:border-forest hover:text-forest"
              >
                Reopen ticket
              </ConfirmFormButton>
            ) : (
              <ConfirmFormButton
                action={setTicketStatus}
                confirmMessage="Close this ticket? You can reopen it later if you still need help."
                fields={{ id: ticket.id, status: "CLOSED" }}
                className="inline-flex min-h-10 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy hover:border-navy/50"
              >
                Close ticket
              </ConfirmFormButton>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="border border-navy/10 bg-white p-6">
          <TicketThread ticketId={ticket.id} messages={ticket.messages} closed={closed} />
        </div>

        <aside className="space-y-6">
          <div className="border border-navy/10 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">About this ticket</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Status</dt>
                <dd className="text-right font-medium text-navy">
                  <TicketStatusChip status={ticket.status} />
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-navy/70">Opened</dt>
                <dd className="text-right font-medium text-navy">{timeFormat.format(ticket.createdAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-navy/10 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Related to</h2>
            <div className="mt-3 space-y-2 text-sm">
              {ticket.order ? (
                <Link href={`/dashboard/orders/${ticket.order.id}`} className="block font-medium text-forest underline-offset-4 hover:underline">
                  Order {ticket.order.reference}
                </Link>
              ) : null}
              {ticket.listing ? (
                <Link href={`/buy-sell/${ticket.listing.slug}`} className="block font-medium text-forest underline-offset-4 hover:underline">
                  {ticket.listing.title}
                </Link>
              ) : null}
              {!ticket.order && !ticket.listing ? <p className="text-navy/70">General enquiry</p> : null}
            </div>
          </div>
        </aside>
      </div>

      <TicketReadMarker ticketId={ticket.id} side="buyer" />
    </>
  );
}
