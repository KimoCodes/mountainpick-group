import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { pageMetadata } from "@/lib/seo";
import { getPublishedTeamMember } from "@/lib/team-members";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const member = await getPublishedTeamMember(slug);
  if (!member) return pageMetadata({ title: "Team Member", description: "Team member profile.", path: "/team" });
  return pageMetadata({
    title: member.name,
    description: member.description,
    path: `/team/${member.slug}`,
  });
}

export default async function TeamMemberPage({ params }: Props) {
  const { slug } = await params;
  const member = await getPublishedTeamMember(slug);
  if (!member) notFound();

  const initials =
    member.name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2) || "TF";

  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <header className="relative overflow-hidden bg-[#0B2A7B] px-6 py-20 text-white md:py-28">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[56px] border-[#1F7BF2]/25"
        />
        <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1fr_20rem]">
          <div>
            <Link
              href="/team"
              className="text-sm font-semibold text-[#6FAEFF] underline-offset-4 hover:underline"
            >
              ← Back to Team
            </Link>
            <p className="mt-10 text-sm font-semibold uppercase tracking-[0.22em] text-[#6FAEFF]">
              {member.role}
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              {member.name}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
              {member.description}
            </p>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[20rem] overflow-hidden rounded-full border-8 border-white/10 bg-[#E8F1FE]">
            {member.photoUrl ? (
              <Image
                src={member.photoUrl}
                alt={member.name}
                fill
                priority
                sizes="(min-width: 768px) 320px, 90vw"
                className="object-cover object-top"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-[#0B2A7B]">
                <LogoMark className="h-20 w-20 text-[#1F7BF2]" />
                <span className="text-xl font-bold">{initials}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="px-6 py-16 md:py-24">
        <article className="mx-auto max-w-4xl rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
            About {member.name}
          </p>
          <div className="mt-6 space-y-6 text-lg leading-relaxed text-slate-600">
            {member.bio.split(/\n{2,}/).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </article>

        <div className="mx-auto mt-12 max-w-4xl text-center">
          <Link
            href="/team"
            className="inline-flex rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-7 py-3 text-sm font-semibold text-white"
          >
            Meet the full team
          </Link>
        </div>
      </main>
    </div>
  );
}
