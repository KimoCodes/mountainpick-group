"use client";

import { useEffect } from "react";
import { markBuyerThreadRead } from "@/app/dashboard/support/actions";
import { markStaffThreadRead } from "@/app/admin/(panel)/support/actions";

/**
 * Marks the viewer's side of the support thread as read when they open it,
 * so unread badges clear without an extra click. Idempotent.
 */
export function TicketReadMarker({ ticketId, side }: { ticketId: string; side: "buyer" | "staff" }) {
  useEffect(() => {
    if (side === "staff") {
      markStaffThreadRead(ticketId);
    } else {
      markBuyerThreadRead(ticketId);
    }
  }, [ticketId, side]);
  return null;
}
