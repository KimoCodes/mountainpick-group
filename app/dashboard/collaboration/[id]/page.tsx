import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { requireRole } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { getCollaborationProject, listProjectRequests } from "@/lib/collaboration";
import { CollabProjectForm } from "@/components/collaboration/CollabProjectForm";
import { CollabRequestStatusChip } from "@/components/collaboration/CollabRequestStatusChip";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import {
  acceptCollabRequest,
  declineCollabRequest,
  removeCollaborator,
  removeProjectFile,
  setCollabProjectOpen,
  uploadProjectFile,
} from "@/app/dashboard/collaboration/actions";

export const metadata: Metadata = { title: "Manage collaboration project" };

const inputCls =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

export default async function ManageCollaborationProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("developer");
  const { id } = await params;

  const project = await getCollaborationProject(id);
  if (!project || project.ownerId !== session.user.id) notFound();

  const [requests, collaborators, files, listings] = await Promise.all([
    listProjectRequests(id),
    db.collaborator.findMany({
      where: { projectId: id },
      orderBy: { joinedAt: "asc" },
      select: { userId: true, joinedAt: true, user: { select: { id: true, name: true, email: true } } },
    }),
    db.projectFile.findMany({
      where: { projectId: id },
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, fileName: true, createdAt: true },
    }),
    db.listing.findMany({
      where: { submitterId: session.user.id, archived: false },
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: { id: true, title: true },
    }),
  ]);

  const pending = requests.filter((r) => r.status === "PENDING");
  const settled = requests.filter((r) => r.status !== "PENDING");

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard/collaboration" className="text-sm font-medium text-forest hover:underline">
          ← My collaborations
        </Link>
        <Link
          href={`/collaboration/${project.id}`}
          className="text-sm font-medium text-forest underline-offset-4 hover:underline"
        >
          View public page ↗
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{project.title}</h1>
        <form action={setCollabProjectOpen}>
          <input type="hidden" name="id" value={project.id} />
          <button
            type="submit"
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              project.open
                ? "border-forest/40 bg-forest/10 text-forest hover:bg-forest/20"
                : "border-navy/30 bg-navy/10 text-navy hover:bg-navy/15"
            }`}
            title={`${project.open ? "Close" : "Open"} this project to requests`}
          >
            {project.open ? "Open — click to close" : "Closed — click to open"}
          </button>
        </form>
      </div>
      <p className="mt-2 text-navy/70">{project.summary}</p>

      {/* ---- Requests ---- */}
      <section className="mt-8 border border-navy/10 bg-white p-6">
        <h2 className="text-lg font-semibold">
          Join requests <span className="text-navy/50">({pending.length} pending)</span>
        </h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-navy/60">No requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pending.map((r) => (
              <li key={r.id} className="rounded border border-gold/40 bg-ivory-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/developers/${r.requester.id}`}
                    className="font-semibold text-navy underline-offset-4 hover:text-forest hover:underline"
                  >
                    {r.requester.name}
                  </Link>
                  <span className="text-xs text-navy/60">
                    {r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{r.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ConfirmFormButton
                    action={acceptCollabRequest}
                    confirmMessage={`Accept ${r.requester.name} as a collaborator on "${project.title}"?`}
                    fields={{ requestId: r.id }}
                    className="inline-flex min-h-10 items-center justify-center bg-forest px-4 text-sm font-medium text-ivory transition-colors hover:bg-forest/90"
                  >
                    Accept
                  </ConfirmFormButton>
                  <ConfirmFormButton
                    action={declineCollabRequest}
                    confirmMessage={`Decline ${r.requester.name}'s request?`}
                    fields={{ requestId: r.id }}
                    className="inline-flex min-h-10 items-center justify-center border border-navy/30 px-4 text-sm font-medium text-navy transition-colors hover:bg-ivory"
                  >
                    Decline
                  </ConfirmFormButton>
                </div>
              </li>
            ))}
            {settled.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border border-navy/10 p-4">
                <div className="min-w-0">
                  <Link
                    href={`/developers/${r.requester.id}`}
                    className="font-medium text-navy underline-offset-4 hover:text-forest hover:underline"
                  >
                    {r.requester.name}
                  </Link>
                  <p className="mt-1 line-clamp-1 text-sm text-navy/60">{r.message}</p>
                </div>
                <CollabRequestStatusChip status={r.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---- Collaborators ---- */}
      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-lg font-semibold">
          Collaborators <span className="text-navy/50">({collaborators.length})</span>
        </h2>
        {collaborators.length === 0 ? (
          <p className="mt-3 text-sm text-navy/60">
            No collaborators yet — accept a join request to add the first one.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-navy/10">
            {collaborators.map((c) => (
              <li key={c.userId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link
                    href={`/developers/${c.user.id}`}
                    className="font-medium text-navy underline-offset-4 hover:text-forest hover:underline"
                  >
                    {c.user.name}
                  </Link>
                  <p className="text-xs text-navy/60">
                    {c.user.email} · joined{" "}
                    {c.joinedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <ConfirmFormButton
                  action={removeCollaborator}
                  confirmMessage={`Remove ${c.user.name} from this project? They lose access to files and discussions.`}
                  fields={{ projectId: project.id, userId: c.userId }}
                  className="inline-flex min-h-9 items-center justify-center gap-1 border border-red-800/40 px-3 text-xs font-medium text-red-800 transition-colors hover:bg-red-50"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" /> Remove
                </ConfirmFormButton>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---- Files ---- */}
      <section className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="text-lg font-semibold">
          Private files <span className="text-navy/50">({files.length})</span>
        </h2>
        <p className="mt-1 text-sm text-navy/70">
          Shared with accepted collaborators after they sign the collaboration agreement.
        </p>
        <form action={uploadProjectFile} className="mt-4 flex flex-wrap items-end gap-3">
          <input type="hidden" name="projectId" value={project.id} />
          <div className="min-w-64 flex-1">
            <label htmlFor="files" className="text-sm font-medium text-navy">
              Add files (PDF, DOC, XLS, CSV, TXT, PPT, ZIP — up to 10 MB each, max 5)
            </label>
            <input
              id="files"
              name="files"
              type="file"
              multiple
              className={`${inputCls} file:mr-3 file:rounded file:border-0 file:bg-navy file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ivory`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            <Upload aria-hidden="true" className="h-4 w-4" /> Upload
          </button>
        </form>
        {files.length > 0 ? (
          <ul className="mt-5 space-y-2">
            {files.map((file) => (
              <li key={file.id} className="flex items-center justify-between gap-4 border border-navy/10 px-4 py-3">
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-forest underline-offset-4 hover:underline"
                >
                  {file.fileName} ↗
                </a>
                <ConfirmFormButton
                  action={removeProjectFile}
                  confirmMessage={`Delete "${file.fileName}"?`}
                  fields={{ projectId: project.id, fileId: file.id }}
                  className="inline-flex min-h-9 items-center justify-center gap-1 border border-navy/25 px-3 text-xs font-medium text-navy transition-colors hover:bg-ivory"
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" /> Delete
                </ConfirmFormButton>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-navy/60">No files yet.</p>
        )}
      </section>

      {/* ---- Edit ---- */}
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">Edit project</h2>
        <CollabProjectForm
          id={project.id}
          values={{
            title: project.title,
            summary: project.summary,
            description: project.description,
            roles: project.rolesNeeded,
            skills: project.skillsNeeded,
            terms: project.terms,
            termsNote: project.termsNote ?? "",
          }}
          listings={listings}
        />
      </section>
    </div>
  );
}
