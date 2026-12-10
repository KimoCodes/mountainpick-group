"use client";

import { deleteProject } from "@/app/admin/(panel)/projects/actions";

export function DeleteProjectButton({ id }: { id: string }) {
  return (
    <form
      action={deleteProject}
      onSubmit={(e) => {
        if (!window.confirm("Delete this project permanently? This cannot be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center border border-red-800/40 bg-white px-6 text-sm font-medium text-red-900 transition-colors hover:bg-red-50"
      >
        Delete project
      </button>
    </form>
  );
}
