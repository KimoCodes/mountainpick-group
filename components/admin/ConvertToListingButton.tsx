"use client";

import { useFormStatus } from "react-dom";

function SubmitLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <span>{pending ? "Working…" : children}</span>;
}

/**
 * Submits the convert-to-listing form after an explicit confirmation,
 * since the action creates a new draft listing.
 */
export function ConvertToListingButton({
  action,
  id,
  title,
  disabled = false,
}: {
  action: (formData: FormData) => void;
  id: string;
  title: string;
  disabled?: boolean;
}) {
  return (
    <form
      action={async (formData) => {
        if (
          window.confirm(
            `Approve “${title}” and create a draft listing from it? You can edit and publish it afterwards.`,
          )
        ) {
          action(formData);
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={disabled}
        className="inline-flex h-10 items-center justify-center bg-forest px-5 text-sm font-medium text-ivory transition-colors hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SubmitLabel>{disabled ? "Already converted" : "Approve & create draft listing"}</SubmitLabel>
      </button>
    </form>
  );
}
