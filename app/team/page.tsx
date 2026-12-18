import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { listPublishedTeamMembers } from "@/lib/team-members";

export const metadata = pageMetadata({
  title: "Team",
  description:
    "Meet the co-founders of Tensorafrica and learn about the roles we are building as the group grows.",
  path: "/team",
});

export default async function TeamPage() {
  const founders = [siteConfig.founder, siteConfig.coFounder];
  const members = await listPublishedTeamMembers();

  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <header className="relative overflow-hidden bg-[#0B2A7B] px-6 py-20 text-white md:py-28">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[56px] border-[#1F7BF2]/25"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-20 left-10 h-52 w-52 rounded-full border-[40px] border-[#6FAEFF]/15"
        />
        <div className="relative mx-auto max-w-5xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#6FAEFF]">
            Our Team
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            People building beyond boundaries
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
            Tensorafrica is being built with a long-term focus on capable people,
            shared purpose, and responsible growth.
          </p>
        </div>
      </header>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Meet our co-founders
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">
              The two co-founders leading Tensorafrica&apos;s formation,
              technology, and long-term vision.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {founders.map((founder) => {
              const initials =
                founder.name
                  ?.split(/\s+/)
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2) ?? "TF";

              return (
                <article
                  key={founder.name}
                  className="rounded-[2.5rem] border border-slate-200 bg-white p-8 text-center shadow-sm md:p-10"
                >
                  <div className="relative mx-auto aspect-square w-full max-w-[18rem] overflow-hidden rounded-full bg-[#E8F1FE]">
                    {founder.photo ? (
                      <Image
                        src={founder.photo}
                        alt={founder.photoAlt}
                        fill
                        priority
                        sizes="(min-width: 768px) 288px, 90vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-4 text-[#0B2A7B]">
                        <LogoMark className="h-16 w-16 text-[#1F7BF2]" />
                        <span className="text-lg font-bold">{initials}</span>
                      </div>
                    )}
                  </div>
                  <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                    {founder.title ?? "Corporate title to be confirmed"}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold">
                    {founder.name ?? "Founder name to be confirmed"}
                  </h3>
                  <p className="mt-5 leading-relaxed text-slate-600">
                    {founder.profile.intro}
                  </p>
                  <Link
                    href={`/founder/${founder.slug}`}
                    className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    View co-founder profile
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
              Team in formation
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
              The roles we are building
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">
              Tensorafrica is growing deliberately. Meet the people now
              helping shape the group and its future.
            </p>
          </div>

          {members.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {members.map((member) => {
                const initials =
                  member.name
                    .split(/\s+/)
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2) || "TF";

                return (
                  <article
                    key={member.id}
                    className="rounded-[2rem] border border-slate-200 bg-[#F1F5FD] p-8 text-center"
                  >
                    <Link
                      href={`/team/${member.slug}`}
                      aria-label={`View ${member.name}'s profile`}
                      className="group mx-auto block h-24 w-24 overflow-hidden rounded-full bg-gradient-to-br from-[#0B2A7B] to-[#1F7BF2] shadow-lg shadow-[#1F7BF2]/20"
                    >
                      {member.photoUrl ? (
                        <Image
                          src={member.photoUrl}
                          alt={member.name}
                          width={96}
                          height={96}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-full w-full items-center justify-center text-xl font-bold text-white"
                        >
                          {initials}
                        </span>
                      )}
                    </Link>
                    <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#1F7BF2]">
                      {member.role}
                    </p>
                    <h3 className="mt-2 text-xl font-bold">{member.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {member.description}
                    </p>
                    <Link
                      href={`/team/${member.slug}`}
                      className="mt-5 inline-block text-sm font-semibold text-[#1F7BF2] underline-offset-4 hover:underline"
                    >
                      View profile
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-12 rounded-[2rem] border border-dashed border-slate-300 bg-[#F1F5FD] px-6 py-12 text-center">
              <p className="text-lg font-semibold">The team is growing.</p>
              <p className="mt-2 text-sm text-slate-600">
                New team profiles will appear here as appointments are confirmed.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 rounded-[2.5rem] bg-[#E8F1FE] p-8 md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">
              Interested in working with us?
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-slate-600">
              Tell us about your skills, interests, and the value you would like
              to create with Tensorafrica.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-7 py-3 text-sm font-semibold text-white"
          >
            Contact us
          </Link>
        </div>
      </section>
    </div>
  );
}
