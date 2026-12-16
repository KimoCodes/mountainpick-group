import Link from "next/link";
import { db } from "@/lib/db";
import { hasProjectAgreement } from "@/lib/collaboration";
import { AGREEMENT_TEXT } from "@/lib/collab-validation";
import { signProjectAgreement } from "@/app/dashboard/collaboration/actions";

type Props = {
  projectId: string;
  viewerId: string | null;
  isOwner: boolean;
  isMember: boolean;
  fileCount: number;
};

/**
 * Private files + the recorded collaboration agreement. Files are visible to
 * the owner and to collaborators who have signed the agreement; everyone else
 * sees the locked state.
 */
export async function AgreementFiles({ projectId, viewerId, isOwner, isMember, fileCount }: Props) {
  const signed = viewerId ? await hasProjectAgreement(projectId, viewerId) : false;
  const canSeeFiles = isOwner || signed;

  const files = canSeeFiles
    ? await db.projectFile.findMany({
        where: { projectId },
        orderBy: { createdAt: "desc" },
        select: { id: true, url: true, fileName: true, createdAt: true },
      })
    : [];

  // The owner never signs; collaborators must accept before files unlock.
  const mustSign = isMember && !isOwner && !signed;

  return (
    <section className="mt-10 border border-navy/15 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-navy">Private files</h2>
        <span className="text-sm text-navy/60">
          {canSeeFiles ? `${fileCount} file${fileCount === 1 ? "" : "s"}` : "Members only"}
        </span>
      </div>

      {mustSign ? (
        <div className="mt-4">
          <p className="text-sm leading-relaxed text-navy/80">
            The owner shares files with collaborators under a recorded agreement. Review and accept it to
            unlock this project&apos;s files.
          </p>
          <pre className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded border border-navy/10 bg-ivory p-4 font-sans text-sm leading-relaxed text-navy/85">
            {AGREEMENT_TEXT}
          </pre>
          <form action={signProjectAgreement} className="mt-4">
            <input type="hidden" name="projectId" value={projectId} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Accept agreement &amp; unlock files
            </button>
          </form>
        </div>
      ) : canSeeFiles ? (
        files.length === 0 ? (
          <p className="mt-4 text-sm text-navy/60">No files shared yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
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
                <time className="text-xs text-navy/60" dateTime={file.createdAt.toISOString()}>
                  {file.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </time>
              </li>
            ))}
          </ul>
        )
      ) : (
        <div className="mt-4 rounded border border-navy/10 bg-ivory px-4 py-3 text-sm text-navy/70">
          {fileCount > 0
            ? `${fileCount} private file${fileCount === 1 ? "" : "s"} shared with accepted collaborators.`
            : "Files are shared with accepted collaborators."}{" "}
          {viewerId ? (
            <>Request access by joining the project.</>
          ) : (
            <Link href="/login" className="font-medium text-forest underline-offset-4 hover:underline">
              Sign in
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
