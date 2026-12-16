"use client";

import { useActionState } from "react";
import {
  createCollabProject,
  updateCollabProject,
  type CollabProjectState,
} from "@/app/dashboard/collaboration/actions";
import { COLLAB_TERMS, COLLAB_TERMS_LABELS, type CollabProjectValues } from "@/lib/collab-validation";

const initial: CollabProjectState = { status: "idle" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";
const labelCls = "text-sm font-medium text-navy";

type Props = {
  /** Present = edit mode. */
  id?: string;
  values?: CollabProjectValues & { termsNote?: string | null };
  /** The developer's own listings, offered as an optional showcase link. */
  listings?: { id: string; title: string }[];
};

/** Create / edit form for a collaboration project. */
export function CollabProjectForm({ id, values, listings = [] }: Props) {
  const action = id ? updateCollabProject : createCollabProject;
  const [state, formAction, pending] = useActionState(action, initial);
  const errors = state.errors ?? {};
  const v = state.values ?? values ?? null;

  const field = (name: string, label: string, node: React.ReactNode, error?: string) => (
    <div>
      <label htmlFor={name} className={labelCls}>
        {label}
      </label>
      {node}
      {error ? <p className="mt-1.5 text-sm font-medium text-red-800">{error}</p> : null}
    </div>
  );

  return (
    <form action={formAction} className="space-y-5 border border-navy/10 bg-white p-6">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {state.status === "error" && state.message ? (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p role="status" className="border-l-4 border-forest bg-green-50 px-4 py-3 text-sm font-medium text-green-900">
          {state.message}
        </p>
      ) : null}

      {field(
        "title",
        "Project title *",
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={100}
          defaultValue={v?.title ?? ""}
          className={inputCls}
          placeholder="Open-source dispatch tracker"
        />,
        errors.title,
      )}

      {field(
        "summary",
        "Short summary *",
        <textarea
          id="summary"
          name="summary"
          rows={2}
          required
          maxLength={200}
          defaultValue={v?.summary ?? ""}
          className={inputCls}
          placeholder="One or two sentences shown on the collaboration board…"
        />,
        errors.summary,
      )}

      {field(
        "description",
        "Full description *",
        <textarea
          id="description"
          name="description"
          rows={8}
          required
          maxLength={5000}
          defaultValue={v?.description ?? ""}
          className={inputCls}
          placeholder="What the project is, what exists already, what you need help with, and how you work…"
        />,
        errors.description,
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {field(
          "roles",
          "Roles needed",
          <input
            id="roles"
            name="roles"
            type="text"
            maxLength={1000}
            defaultValue={v?.roles?.join(", ") ?? ""}
            className={inputCls}
            placeholder="Backend developer, UI designer"
          />,
          errors.roles,
        )}
        {field(
          "skills",
          "Skills needed",
          <input
            id="skills"
            name="skills"
            type="text"
            maxLength={1000}
            defaultValue={v?.skills?.join(", ") ?? ""}
            className={inputCls}
            placeholder="React, PostgreSQL, Node.js"
          />,
          errors.skills,
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {field(
          "terms",
          "Terms *",
          <select
            id="terms"
            name="terms"
            required
            defaultValue={v?.terms ?? "VOLUNTEER"}
            className={inputCls}
          >
            {COLLAB_TERMS.map((term) => (
              <option key={term} value={term}>
                {COLLAB_TERMS_LABELS[term]}
              </option>
            ))}
          </select>,
          errors.terms,
        )}
        {field(
          "termsNote",
          "Terms detail",
          <input
            id="termsNote"
            name="termsNote"
            type="text"
            maxLength={300}
            defaultValue={v?.termsNote ?? ""}
            className={inputCls}
            placeholder="e.g. 60/40 revenue split, or day rates for paid work"
          />,
          errors.termsNote,
        )}
      </div>

      {!id && listings.length > 0 ? (
        field(
          "listingId",
          "Showcase link (optional)",
          <select id="listingId" name="listingId" defaultValue="" className={inputCls}>
            <option value="">No marketplace listing</option>
            {listings.map((listing) => (
              <option key={listing.id} value={listing.id}>
                {listing.title}
              </option>
            ))}
          </select>,
        )
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving…" : id ? "Save project" : "Create project"}
      </button>
    </form>
  );
}
