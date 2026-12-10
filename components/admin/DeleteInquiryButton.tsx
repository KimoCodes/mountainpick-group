"use client";

import { Trash2 } from "lucide-react";
import { deleteInquiry } from "@/app/admin/(panel)/inquiries/actions";
import type { InquiryType } from "@/lib/inquiry-workflow";

export function DeleteInquiryButton({ id, type, name }: { id: string; type: InquiryType; name: string }) {
  return (
    <form
      action={deleteInquiry}
      onSubmit={(e) => {
        if (!window.confirm(`Delete the inquiry from ${name}? This cannot be undone.`)) e.preventDefault();
      }}
      className="inline"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="type" value={type} />
      <button
        type="submit"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-navy/20 bg-white text-navy/70 transition-colors hover:border-red-800/40 hover:text-red-800"
        title="Delete inquiry"
      >
        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
