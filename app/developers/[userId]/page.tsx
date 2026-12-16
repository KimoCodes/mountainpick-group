import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink, Github, Linkedin, MapPin, Globe, MessageSquare } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { getPublicProfile } from "@/lib/profiles";
import { formatPrice } from "@/lib/listing-validation";
import { COMMISSION_TERMS } from "@/lib/commission";
import { getSession } from "@/lib/admin-auth";
import { isBlockedBetween, isBlocking } from "@/lib/collaboration";
import { ReportForm } from "@/components/collaboration/ReportForm";
import { ConfirmFormButton } from "@/components/requests/ConfirmFormButton";
import { blockUser, unblockUser } from "@/app/collaboration/actions";

type Props = { params: Promise<{ userId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { userId } = await params;
  const profile = await getPublicProfile(userId);
  if (!profile) return { title: "Developer" };
  return pageMetadata({
    title: profile.name,
    description: `${profile.headline} — ${profile.bio.slice(0, 140)}`,
    path: `/developers/${userId}`,
  });
}

export default async function DeveloperProfilePage({ params }: Props) {
  const { userId } = await params;
  const [profile, session] = await Promise.all([getPublicProfile(userId), getSession()]);
  if (!profile) notFound();

  const viewerId = session?.user.id ?? null;
  const isSelf = viewerId === userId;
  const canMessage = Boolean(viewerId) && !isSelf && session?.user.role === "developer";
  const blocked = viewerId && !isSelf ? await isBlockedBetween(viewerId, userId) : false;
  const viewerBlocks = viewerId && !isSelf ? await isBlocking(viewerId, userId) : false;

  return (
    <>
      <PageHeader title={profile.name} lead={profile.headline} />

      <Section>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div>
            <div className="flex flex-wrap items-start gap-5">
              <span
                aria-hidden="true"
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-navy text-3xl font-semibold text-ivory"
              >
                {profile.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-lg font-medium text-navy">{profile.headline}</p>
                {profile.location ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-navy/65">
                    <MapPin aria-hidden="true" className="h-4 w-4" />
                    {profile.location}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  {profile.website ? (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline"
                    >
                      <Globe aria-hidden="true" className="h-4 w-4" />
                      Website
                    </a>
                  ) : null}
                  {profile.github ? (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline"
                    >
                      <Github aria-hidden="true" className="h-4 w-4" />
                      GitHub
                    </a>
                  ) : null}
                  {profile.linkedin ? (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline"
                    >
                      <Linkedin aria-hidden="true" className="h-4 w-4" />
                      LinkedIn
                    </a>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">About</h2>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-navy/85">{profile.bio}</p>
            </div>

            {profile.skills.length > 0 ? (
              <div className="mt-8">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Skills</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.skills.map((s) => (
                    <li
                      key={s}
                      className="rounded-full border border-navy/15 bg-ivory px-3 py-1 text-sm font-medium text-navy/80"
                    >
                      <Link href={`/developers?skill=${encodeURIComponent(s)}`} className="hover:text-forest">
                        {s}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="border border-navy/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">Working with {profile.name.split(" ")[0]}</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy/75">
              Interested in this developer&apos;s work? Browse their projects below, or reach out through the
              listing inquiry on any project.
            </p>
            <p className="mt-4 border-l-2 border-gold bg-ivory-200 px-4 py-3 text-xs leading-relaxed text-navy/75">
              {COMMISSION_TERMS}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {canMessage ? (
                <Link
                  href={`/dashboard/messages?to=${userId}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-5 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
                >
                  <MessageSquare aria-hidden="true" className="h-4 w-4" /> Message
                </Link>
              ) : null}
              <Link
                href="/developers"
                className="inline-flex min-h-11 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
              >
                ← All developers
              </Link>
            </div>

            {viewerId && !isSelf ? (
              <div className="mt-6 space-y-3 border-t border-navy/10 pt-5">
                {blocked && viewerBlocks ? (
                  <ConfirmFormButton
                    action={unblockUser}
                    confirmMessage={`Unblock ${profile.name}?`}
                    fields={{ blockedId: userId }}
                    className="text-sm font-medium text-navy underline-offset-4 hover:underline"
                  >
                    Unblock {profile.name}
                  </ConfirmFormButton>
                ) : blocked ? null : (
                  <ConfirmFormButton
                    action={blockUser}
                    confirmMessage={`Block ${profile.name}? They won't be able to message you or receive your requests.`}
                    fields={{ blockedId: userId }}
                    className="text-sm font-medium text-navy/70 underline-offset-4 hover:text-navy hover:underline"
                  >
                    Block {profile.name}
                  </ConfirmFormButton>
                )}
                {blocked && !viewerBlocks ? (
                  <p className="text-sm text-navy/60">{profile.name} has blocked you.</p>
                ) : null}
                <div>
                  <ReportForm targetType="user" targetId={userId} label="Report this developer" />
                </div>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Projects on the marketplace {profile.listings.length > 0 ? `(${profile.listings.length})` : ""}
            </h2>
            <Link href="/buy-sell" className="text-sm font-medium text-forest underline-offset-4 hover:underline">
              Browse all listings →
            </Link>
          </div>

          {profile.listings.length === 0 ? (
            <div className="mt-6 border border-dashed border-navy/20 bg-white p-8 text-center text-navy/70">
              No live projects yet — approved submissions appear here once published.
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {profile.listings.map((l) => {
                const price = l.price !== null ? formatPrice(l.price, l.currency) : null;
                return (
                  <li key={l.id}>
                    <Link
                      href={`/buy-sell/${l.slug}`}
                      className="group flex h-full flex-col overflow-hidden border border-navy/10 bg-white transition-shadow duration-200 hover:shadow-[0_12px_32px_-16px_rgba(21,45,60,0.35)]"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                        {l.coverImage ? (
                          <Image
                            src={l.coverImage}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 100vw, 33vw"
                            className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-navy-700">
                            <span className="text-5xl font-semibold text-ivory/30" aria-hidden="true">
                              {l.title.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <span className="text-xs font-medium uppercase tracking-wide text-navy/70">{l.category}</span>
                          {l.kind === "PRODUCT" ? (
                            <span className="bg-navy px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
                              Product
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-lg font-semibold leading-snug text-navy group-hover:text-forest">
                          {l.title}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{l.summary}</p>
                        <div className="mt-4 flex items-end justify-between gap-3">
                          <span className="text-base font-semibold text-navy">
                            {price ?? <span className="text-sm font-medium text-navy/70">Price on request</span>}
                          </span>
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-forest">
                            View <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Section>
    </>
  );
}
