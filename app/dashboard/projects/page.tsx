import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { listSubmissionsForUser } from "@/lib/submissions";
import { SubmissionStatusChip } from "@/components/admin/SubmissionStatusChip";

export const metadata: Metadata = { title: "My projects" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function MyProjectsPage() {
  const session = await requireUser();
  const submissions = await listSubmissionsForUser(session.user.id);
  const hasProfile = session.user.role === "developer";

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">My projects</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Projects you submitted for the marketplace. Our team reviews every submission — approved projects go
            live as listings where buyers and investors browse.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {hasProfile ? (
            <Link
              href="/dashboard/profile"
              className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-6 text-[0.95rem] font-medium text-navy transition-colors hover:border-forest hover:text-forest"
            >
              My profile
            </Link>
          ) : null}
          <Link
            href="/dashboard/projects/new"
            className="inline-flex min-h-12 items-center justify-center bg-navy px-6 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Submit a project
          </Link>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No projects yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy/70">
            Submit your first project for review. You get a tracking code, and approved projects are published to
            the marketplace — free to list, with a 10% commission only on completed sales.
          </p>
          <Link
            href="/dashboard/projects/new"
            className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Submit a project
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {submissions.map((s) => (
            <li key={s.id} className="border border-navy/10 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs tracking-widest text-navy/60">{s.reference}</p>
                  <h2 className="mt-0.5 truncate text-lg font-semibold">{s.title}</h2>
                  <p className="mt-1 text-sm text-navy/60">
                    {s.category} · Submitted {dateFormat.format(s.createdAt)}
                    {s.ownershipConfirmed ? " · Ownership confirmed" : ""}
                  </p>
                  {s.listing ? (
                    <p className="mt-2 text-sm">
                      {s.listing.published ? (
                        <Link href={`/buy-sell/${s.listing.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                          Live on the marketplace ↗
                        </Link>
                      ) : (
                        <span className="text-navy/60">Approved — awaiting publication by the team.</span>
                      )}
                    </p>
                  ) : null}
                  {s.adminNote ? (
                    <p className="mt-3 border-l-2 border-gold bg-ivory-200 px-4 py-2.5 text-sm text-navy/80">
                      <span className="font-semibold">Team note:</span> {s.adminNote}
                    </p>
                  ) : null}
                </div>
                <SubmissionStatusChip status={s.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
