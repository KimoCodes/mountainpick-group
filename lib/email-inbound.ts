import { db } from "@/lib/db";

export type InboundEmailPayload = {
  providerMessageId: string;
  fromEmail: string;
  subject: string;
  body: string;
};

export function referenceFromSubject(subject: string): string | null {
  const match = subject.match(/\bMP-[A-Z0-9]{8}\b/i);
  return match ? match[0].toUpperCase() : null;
}

function fromEmail(value: string): string {
  const match = value.match(/<([^<>]+)>/);
  return (match?.[1] ?? value).trim().toLowerCase();
}

export async function linkInboundEmail(payload: InboundEmailPayload): Promise<{
  status: "LINKED" | "UNMATCHED" | "FAILED";
  matchedType?: string;
  matchedId?: string;
}> {
  const reference = referenceFromSubject(payload.subject);
  const sender = fromEmail(payload.fromEmail);
  try {
    const existing = await db.inboundEmail.findUnique({
      where: { providerMessageId: payload.providerMessageId },
      select: { id: true, status: true, matchedType: true, matchedId: true },
    });
    if (existing) {
      return {
        status: existing.status === "LINKED" ? "LINKED" : "UNMATCHED",
        matchedType: existing.matchedType ?? undefined,
        matchedId: existing.matchedId ?? undefined,
      };
    }

    if (!reference) {
      await db.inboundEmail.create({
        data: {
          providerMessageId: payload.providerMessageId,
          fromEmail: sender,
          subject: payload.subject,
          body: payload.body,
          status: "UNMATCHED",
        },
      });
      return { status: "UNMATCHED" };
    }

    const [contact, listing, request, ticket, submission, order] = await Promise.all([
      db.contactInquiry.findUnique({
        where: { reference },
        select: { id: true, email: true },
      }),
      db.listingInquiry.findUnique({
        where: { reference },
        select: { id: true, email: true },
      }),
      db.serviceRequest.findUnique({
        where: { reference },
        select: { id: true, email: true },
      }),
      db.supportTicket.findUnique({
        where: { reference },
        select: { id: true, buyerEmail: true },
      }),
      db.sellerSubmission.findUnique({
        where: { reference },
        select: { id: true, email: true },
      }),
      db.order.findUnique({
        where: { reference },
        select: { id: true, buyerEmail: true },
      }),
    ]);

    let matchedType: string | null = null;
    let matchedId: string | null = null;
    if (contact && contact.email.toLowerCase() === sender) {
      matchedType = "contact_inquiry";
      matchedId = contact.id;
    } else if (listing && listing.email.toLowerCase() === sender) {
      matchedType = "listing_inquiry";
      matchedId = listing.id;
    } else if (request && request.email.toLowerCase() === sender) {
      matchedType = "service_request";
      matchedId = request.id;
    } else if (ticket && ticket.buyerEmail.toLowerCase() === sender) {
      matchedType = "support_ticket";
      matchedId = ticket.id;
    } else if (submission && submission.email.toLowerCase() === sender) {
      matchedType = "seller_submission";
      matchedId = submission.id;
    } else if (order && order.buyerEmail.toLowerCase() === sender) {
      matchedType = "order";
      matchedId = order.id;
    }

    if (matchedType === "support_ticket" && matchedId) {
      await db.supportMessage.create({
        data: {
          ticketId: matchedId,
          body: payload.body,
          fromStaff: false,
        },
      });
      await db.supportTicket.update({
        where: { id: matchedId },
        data: { status: "OPEN", buyerReadAt: new Date(), updatedAt: new Date() },
      });
    } else if (matchedType === "contact_inquiry" && matchedId) {
      await db.inquiryNote.create({
        data: {
          inquiryType: "contact",
          inquiryId: matchedId,
          body: payload.body,
        },
      });
    } else if (matchedType === "listing_inquiry" && matchedId) {
      await db.inquiryNote.create({
        data: {
          inquiryType: "listing",
          inquiryId: matchedId,
          body: payload.body,
        },
      });
    } else if (matchedType === "service_request" && matchedId) {
      await db.requestMessage.create({
        data: {
          requestId: matchedId,
          body: payload.body,
          fromStaff: false,
        },
      });
    }

    await db.inboundEmail.create({
      data: {
        providerMessageId: payload.providerMessageId,
        fromEmail: sender,
        subject: payload.subject,
        body: payload.body,
        reference,
        matchedType,
        matchedId,
        status: matchedId ? "LINKED" : "UNMATCHED",
      },
    });
    return matchedId
      ? { status: "LINKED", matchedType: matchedType ?? undefined, matchedId }
      : { status: "UNMATCHED" };
  } catch (error) {
    console.error("email: inbound linking failed", error);
    try {
      await db.inboundEmail.upsert({
        where: { providerMessageId: payload.providerMessageId },
        create: {
          providerMessageId: payload.providerMessageId,
          fromEmail: sender,
          subject: payload.subject,
          body: payload.body,
          reference,
          status: "FAILED",
          error: "Inbound linking failed",
        },
        update: { status: "FAILED", error: "Inbound linking failed" },
      });
    } catch {
      console.error("email: inbound failure record failed");
    }
    return { status: "FAILED" };
  }
}
