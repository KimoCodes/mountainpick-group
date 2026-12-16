import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ExternalLink, ShieldAlert } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Section } from "@/components/ui/Section";
import { getSession } from "@/lib/admin-auth";
import {
  canViewCollabProject,
  getCollaborationProject,
  isBlockedBetween,
  isBlocking,
  isCollaborator,
} from "@/lib/collaboration";
import { db } from "@/lib/db";
import { CollabTermsChip } from "@/components/collaboration/CollabTermsChip";
import { CollabRequestForm } from "@/components/collaboration/CollabRequestForm";
import { ReportForm } from "@/components/collaboration/ReportForm";
import { AgreementFiles } from "@/components/collaboration/AgreementFiles";
import { ProjectThread } from "@/components/collaboration/ProjectThread";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import { blockUser, unblockUser } from "@/app/collaboration/actions";
import { COLLAB_TERMS_LABELS } from "@/lib/collab-validation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getCollaborationProject(id);
  if (!project) return { title: "Collaboration project" };
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/collaboration/${id}`,
  });
}

export default async function CollaborationProjectPage({ params }: Props) {
  const { id } = await params;
  const [project, session] = await Promise.all([getCollaborationProject(id), getSession()]);
  if (!project) notFound();

  const viewerId = session?.user.id ?? null;
  const isOwner = viewerId === project.ownerId;
  const isMember = viewerId ? await isCollaborator(project.id, viewerId) : false;

  // Closed projects stay private to the owner and collaborators.
  if (!canViewCollabProject(project, viewerId) && !isMember) notFound();

  const viewerRequest = viewerId
    ? await db.collaborationRequest.findUnique({
        where: { projectId_requesterId: { projectId: project.id, requesterId: viewerId } },
        select: { status: true },
      })
    : null;

  const blocked = viewerId ? await isBlockedBetween(viewerId, project.ownerId) : false;
  const viewerBlocks = viewerId ? await isBlocking(viewerId, project.ownerId) : false;
  const isDeveloper = session?.user.role === "developer";

  const joined = await db.collaborator.findMany({
    where: { projectId: project.id },
    take: 20,
    select: { user: { select: { id: true, name: true } } },
  });

  return (
    <>
      <Section>
        <div className="mx-auto max-w-4xl">
          <Link href="/collaboration" className="text-sm font-medium text-forest hover:underline">
            ← Collaboration board
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <CollabTermsChip terms={project.terms} />
            {!project.open ? (
              <span className="inline-flex items-center rounded-full border border-navy/30 bg-navy/10 px-2.5 py-0.5 text-xs font-semibold text-navy">
                Closed
              </span>
            ) : null}
            <h1 className="text-3xl font-semibold text-navy">{project.title}</h1>
          </div>
          <p className="mt-2 text-navy/70">{project.summary}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy/70">
            <span>
              Owner:{" "}
              <Link
                href={`/developers/${project.owner.id}`}
                className="font-medium text-forest underline-offset-4 hover:underline"
              >
                {project.owner.name}
              </Link>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="h-4 w-4" />
              Posted {project.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </span>
            {project.listing ? (
              <Link
                href={`/buy-sell/${project.listing.slug}`}
                className="inline-flex items-center gap-1 font-medium text-forest underline-offset-4 hover:underline"
              >
                Showcased listing <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <div className="border border-navy/10 bg-white p-6">
                <h2 className="text-lg font-semibold text-navy">About the project</h2>
                <p className="mt-4 whitespace-pre-wrap text-[1.02rem] leading-[1.7] text-navy/85">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border border-navy/10 bg-white p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Roles needed</h3>
                  {project.rolesNeeded.length === 0 ? (
                    <p className="mt-2 text-sm text-navy/60">Any role — open to offers.</p>
                  ) : (
                    <ul className="mt-2 space-y-1 text-sm text-navy/85">
                      {project.rolesNeeded.map((role) => (
                        <li key={role}>• {role}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="border border-navy/10 bg-white p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Skills needed</h3>
                  {project.skillsNeeded.length === 0 ? (
                    <p className="mt-2 text-sm text-navy/60">Not specified.</p>
                  ) : (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {project.skillsNeeded.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full border border-navy/15 bg-ivory px-2.5 py-0.5 text-xs text-navy/75"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-6 border border-gold/40 bg-ivory-200 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Terms</h3>
                <p className="mt-2 text-navy/85">
                  <span className="font-semibold">{COLLAB_TERMS_LABELS[project.terms]}</span>
                  {project.termsNote ? <> — {project.termsNote}</> : null}
                </p>
              </div>

              {joined.length > 0 ? (
                <div className="mt-6 border border-navy/10 bg-white p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Collaborators</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {joined.map((c) => (
                      <li key={c.user.id}>
                        <Link
                          href={`/developers/${c.user.id}`}
                          className="rounded-full border border-navy/15 bg-ivory px-3 py-1 text-sm text-navy/80 hover:border-forest hover:text-forest"
                        >
                          {c.user.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              {!viewerId ? (
                <div className="border border-navy/15 bg-white p-5">
                  <h2 className="text-lg font-semibold text-navy">Want to collaborate?</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    Sign in with a developer account to send the owner a collaboration request.
                  </p>
                  <Link
                    href="/login"
                    className="mt-4 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
                  >
                    Sign in to request
                  </Link>
                </div>
              ) : isOwner ? (
                <div className="border border-navy/15 bg-white p-5">
                  <h2 className="text-lg font-semibold text-navy">Your project</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    You own this project. Manage requests, collaborators and files from your dashboard.
                  </p>
                  <Link
                    href={`/dashboard/collaboration/${project.id}`}
                    className="mt-4 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
                  >
                    Manage project
                  </Link>
                </div>
              ) : isMember ? (
                <div className="border border-forest/40 bg-forest/5 p-5">
                  <h2 className="text-lg font-semibold text-navy">You&apos;re a collaborator</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    You can join the discussion below and, after accepting the agreement, access private files.
                  </p>
                </div>
              ) : !isDeveloper ? (
                <div className="border border-navy/15 bg-white p-5">
                  <h2 className="text-lg font-semibold text-navy">Developer accounts only</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    Collaboration requests are sent by registered developers.
                  </p>
                </div>
              ) : viewerRequest?.status === "PENDING" ? (
                <div className="border border-gold/50 bg-ivory-200 p-5">
                  <h2 className="text-lg font-semibold text-navy">Request pending</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    The owner has your request. You&apos;ll get a notification when they respond.
                  </p>
                </div>
              ) : blocked ? (
                <div className="border border-navy/15 bg-white p-5">
                  <h2 className="text-lg font-semibold text-navy">Unavailable</h2>
                  <p className="mt-2 text-sm leading-relaxed text-navy/75">
                    You cannot send a request for this project right now.
                  </p>
                </div>
              ) : (
                <div>
                  <h2 className="mb-3 text-lg font-semibold text-navy">
                    {viewerRequest?.status === "DECLINED" ? "Request again" : "Request to collaborate"}
                  </h2>
                  <CollabRequestForm projectId={project.id} />
                </div>
              )}

              {!isOwner && viewerId ? (
                <div className="space-y-4 border border-navy/10 bg-white p-5">
                  <h3 className="text-sm font-semibold text-navy">Safety</h3>
                  {blocked && viewerBlocks ? (
                    <ConfirmFormButton
                      action={unblockUser}
                      confirmMessage={`Unblock ${project.owner.name}?`}
                      fields={{ blockedId: project.owner.id }}
                      className="inline-flex min-h-10 items-center justify-center border border-navy/30 px-4 text-sm font-medium text-navy transition-colors hover:bg-ivory"
                    >
                      Unblock {project.owner.name}
                    </ConfirmFormButton>
                  ) : blocked ? (
                    <p className="text-sm text-navy/70">
                      {project.owner.name} has blocked you.
                    </p>
                  ) : (
                    <ConfirmFormButton
                      action={blockUser}
                      confirmMessage={`Block ${project.owner.name}? They won't be able to message you or receive your requests.`}
                      fields={{ blockedId: project.owner.id }}
                      className="inline-flex min-h-10 items-center justify-center border border-navy/30 px-4 text-sm font-medium text-navy transition-colors hover:bg-ivory"
                    >
                      Block {project.owner.name}
                    </ConfirmFormButton>
                  )}
                  <div className="border-t border-navy/10 pt-3">
                    <ReportForm targetType="project" targetId={project.id} label="Report this project" />
                  </div>
                </div>
              ) : null}
            </aside>
          </div>

          <AgreementFiles
            projectId={project.id}
            viewerId={viewerId}
            isOwner={isOwner}
            isMember={isMember}
            fileCount={project._count.files}
          />

          <ProjectThread projectId={project.id} viewerId={viewerId} canPost={isOwner || isMember} />

          {isOwner || isMember ? null : (
            <p className="mt-8 flex items-start gap-2 text-sm text-navy/60">
              <ShieldAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              Project details and files stay private to the owner and accepted collaborators.
            </p>
          )}
        </div>
      </Section>
    </>
  );
}
