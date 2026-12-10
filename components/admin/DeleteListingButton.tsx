"use client";

import { deleteListing } from "@/app/admin/(panel)/listings/actions";

export function DeleteListingButton({ id }: { id: string }) {
  return (
    <form
      action={deleteListing}
      onSubmit={(e) => {
        if (!window.confirm("Delete this listing permanently? Its inquiries will be deleted too. This cannot be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center border border-red-800/40 bg-white px-6 text-sm font-medium text-red-900 transition-colors hover:bg-red-50"
      >
        Delete listing
      </button>
    </form>
  );
}
