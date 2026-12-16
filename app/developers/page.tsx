import type { Metadata } from "next";
import Link from "next/link";
import { Search, MapPin } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { getProfileSkillFacets, listPublicProfiles } from "@/lib/profiles";

export const metadata: Metadata = pageMetadata({
  title: "Developers",
  description:
    "Meet the developers on Tensorafrica — profiles, skills and the projects they are bringing to the marketplace.",
  path: "/developers",
});

const inputBase =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function DevelopersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; skill?: string }>;
}) {
  const sp = await searchParams;
  const q = first(sp.q).trim().slice(0, 100);
  const skill = first(sp.skill).trim().slice(0, 40);

  const [profiles, skills] = await Promise.all([
    listPublicProfiles({ q, skill }),
    getProfileSkillFacets(),
  ]);

  return (
    <>
      <PageHeader
        title="Developer marketplace"
        lead="Developers showcase their work here to attract investment, buyers and collaborators."
      />
      <Section>
        <form
          method="get"
          action="/developers"
          className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
          aria-label="Filter developers"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_auto] md:items-end">
            <div>
              <label htmlFor="q" className="text-sm font-medium text-navy">
                Search
              </label>
              <div className="relative">
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={q}
                  maxLength={100}
                  placeholder="Name, headline or bio"
                  className={`${inputBase} pr-10`}
                />
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/70"
                />
              </div>
            </div>
            <div>
              <label htmlFor="skill" className="text-sm font-medium text-navy">
                Skill
              </label>
              <select id="skill" name="skill" defaultValue={skill} className={inputBase}>
                <option value="">Any skill</option>
                {skills.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
              >
                Filter
              </button>
              {q || skill ? (
                <Link
                  href="/developers"
                  className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </div>
        </form>

        {profiles.length === 0 ? (
          <div className="border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
            {q || skill ? "No developers match this filter." : "No developer profiles yet — the directory is just getting started."}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((p) => (
              <li key={p.userId}>
                <Link
                  href={`/developers/${p.userId}`}
                  className="group flex h-full flex-col border border-navy/10 bg-white p-6 transition-colors hover:border-forest"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-lg font-semibold text-ivory"
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-navy group-hover:text-forest">{p.name}</h2>
                      {p.location ? (
                        <p className="flex items-center gap-1 truncate text-sm text-navy/60">
                          <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                          {p.location}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-4 text-sm font-medium text-navy">{p.headline}</p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/70 line-clamp-3">{p.bio}</p>
                  {p.skills.length > 0 ? (
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {p.skills.slice(0, 6).map((s) => (
                        <li
                          key={s}
                          className="rounded-full border border-navy/15 bg-ivory px-2.5 py-0.5 text-xs font-medium text-navy/75"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
