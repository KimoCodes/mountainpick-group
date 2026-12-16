import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/admin-auth";
import { listCollabRequestsForUser, listMyCollabProjects } from "@/lib/collaboration";
import { CollabTermsChip } from "@/components/collaboration/CollabTermsChip";
import { CollabRequestStatusChip } from "@/components/collaboration/CollabRequestStatusChip";

export const metadata: Metadata = { title: "My collaborations" };

export default async function MyCollaborationPage() {
  const session = await requireUser();
  const [projects, sent] = await Promise.all([
    listMyCollabProjects(session.user.id),
    listCollabRequestsForUser(session.user.id),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">My collaborations</h1>
          <p className="mt-1 max-w-2xl text-navy/70">
            Projects you&apos;ve opened for collaboration, plus the requests you&apos;ve sent to other developers.
          </p>
        </div>
        <Link
          href="/dashboard/collaboration/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New project
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Projects I run</h2>
        {projects.length === 0 ? (
          <div className="mt-3 border border-dashed border-navy/20 bg-white p-8 text-center text-navy/70">
            You haven&apos;t opened a collaboration project yet.{" "}
            <Link href="/dashboard/collaboration/new" className="font-medium text-forest underline-offset-4 hover:underline">
              Create your first one
            </Link>
            .
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/dashboard/collaboration/${p.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 border border-navy/10 bg-white p-5 transition-colors hover:border-forest"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-navy">{p.title}</span>
                      <CollabTermsChip terms={p.terms} />
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          p.open
                            ? "border-forest/40 bg-forest/10 text-forest"
                            : "border-navy/30 bg-navy/10 text-navy"
                        }`}
                      >
                        {p.open ? "Open" : "Closed"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-navy/60">
                      {p._count.collaborators} collaborator{p._count.collaborators === 1 ? "" : "s"} ·{" "}
                      {p._count.requests} request{p._count.requests === 1 ? "" : "s"} · {p._count.files} file
                      {p._count.files === 1 ? "" : "s"} · {p._count.messages} message
                      {p._count.messages === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-forest">Manage →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Requests I&apos;ve sent</h2>
        {sent.length === 0 ? (
          <div className="mt-3 border border-dashed border-navy/20 bg-white p-8 text-center text-navy/70">
            Find projects on the{" "}
            <Link href="/collaboration" className="font-medium text-forest underline-offset-4 hover:underline">
              collaboration board
            </Link>{" "}
            and request to join them.
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {sent.map((r) => (
              <li key={r.id} className="border border-navy/10 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/collaboration/${r.project.id}`}
                    className="font-semibold text-navy underline-offset-4 hover:text-forest hover:underline"
                  >
                    {r.project.title}
                  </Link>
                  <CollabRequestStatusChip status={r.status} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-navy/70">{r.message}</p>
                <p className="mt-1 text-xs text-navy/55">
                  Sent {r.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
