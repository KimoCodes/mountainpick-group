"use client";

import { useState } from "react";
import { deleteTeamMember } from "@/app/admin/(panel)/team/actions";

export function DeleteTeamMemberButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-10 items-center justify-center border border-red-800/40 px-5 text-sm font-medium text-red-900 hover:bg-red-50"
      >
        Delete team member
      </button>
    );
  }

  return (
    <form action={deleteTeamMember} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm font-medium text-red-900">Delete this team member permanently?</p>
      <button type="submit" className="min-h-10 bg-red-900 px-5 text-sm font-medium text-white">
        Yes, delete
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="min-h-10 border border-navy/20 px-5 text-sm font-medium"
      >
        Cancel
      </button>
    </form>
  );
}
