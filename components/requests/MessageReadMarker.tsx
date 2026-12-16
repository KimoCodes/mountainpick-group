"use client";

import { useEffect } from "react";
import { markThreadRead } from "@/app/dashboard/requests/actions";
import { markStaffThreadRead } from "@/app/admin/(panel)/requests/actions";

/**
 * Marks the viewer's side of the thread as read when they open it, so unread
 * badges clear without an extra click. Idempotent.
 */
export function MessageReadMarker({ requestId, side }: { requestId: string; side: "client" | "staff" }) {
  useEffect(() => {
    if (side === "staff") {
      markStaffThreadRead(requestId);
    } else {
      markThreadRead(requestId);
    }
  }, [requestId, side]);
  return null;
}
