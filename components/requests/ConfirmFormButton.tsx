"use client";

import type { ReactNode } from "react";

type Props = {
  /** Server action posted with the generated hidden fields. */
  action: (form: FormData) => void | Promise<void>;
  /** Browser confirm() text shown before submitting. */
  confirmMessage: string;
  /** Hidden inputs, e.g. { milestoneId: "abc" }. */
  fields: Record<string, string>;
  className?: string;
  children: ReactNode;
};

/** Submit button with a confirmation dialog and hidden fields (admin destructive/flow actions). */
export function ConfirmFormButton({ action, confirmMessage, fields, className, children }: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmMessage)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
