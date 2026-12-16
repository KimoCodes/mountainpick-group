"use client";

import { useEffect } from "react";
import { markConversationRead } from "@/app/dashboard/messages/actions";

/**
 * Clears unread flags for an opened direct thread on mount so badges clear
 * without an extra click. Idempotent.
 */
export function DirectReadMarker({ partnerId }: { partnerId: string }) {
  useEffect(() => {
    markConversationRead(partnerId);
  }, [partnerId]);
  return null;
}
