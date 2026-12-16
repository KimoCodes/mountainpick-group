import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users, Handshake } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { CollabTermsChip } from "@/components/collaboration/CollabTermsChip";
import { getCollabSkillFacets, listOpenCollaborationProjects } from "@/lib/collaboration";
import { COLLAB_TERMS, COLLAB_TERMS_LABELS } from "@/lib/collab-validation";

export const metadata: Metadata = pageMetadata({
  title: "Collaboration",
  description:
    "Projects from Tensorafrica developers looking for collaborators — browse roles, skills and terms, and request to join.",
  path: "/collaboration",
});

const inputBase =
  "block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:outline-none focus:ring-1 focus:ring-navy";

export default async function CollaborationBoardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; skill?: string; terms?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, 100);
  const skill = (params.skill ?? "").slice(0, 40);
  const terms = (params.terms ?? "").slice(0, 30);

  const [projects, facets] = await Promise.all([
    listOpenCollaborationProjects({ q, skill, terms }),
    getCollabSkillFacets(),
  ]);
  const skills = facets.map((f) => f.skill);

  return (
    <>
      <PageHeader
        title="Collaboration board"
        lead="Developers open their projects to collaborators — find a role you fit, agree the terms, and build together."
      />
      <Section>
        <form
          method="get"
          action="/collaboration"
          className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
          aria-label="Filter collaboration projects"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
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
                  placeholder="Project title, summary or owner"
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
            <div>
              <label htmlFor="terms" className="text-sm font-medium text-navy">
                Terms
              </label>
              <select id="terms" name="terms" defaultValue={terms} className={inputBase}>
                <option value="">Any terms</option>
                {COLLAB_TERMS.map((term) => (
                  <option key={term} value={term}>
                    {COLLAB_TERMS_LABELS[term]}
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
              {q || skill || terms ? (
                <Link
                  href="/collaboration"
                  className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-5 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </div>
        </form>

        {projects.length === 0 ? (
          <div className="border border-dashed border-navy/20 bg-white p-10 text-center text-navy/70">
            {q || skill || terms
              ? "No projects match this filter."
              : "No open collaboration projects yet — developers post theirs from their dashboard."}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/collaboration/${p.id}`}
                  className="group flex h-full flex-col border border-navy/10 bg-white p-6 transition-colors hover:border-forest"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <CollabTermsChip terms={p.terms} />
                    <span className="text-xs text-navy/60">{p.owner.name}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-navy group-hover:text-forest">{p.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75">{p.summary}</p>

                  {p.rolesNeeded.length > 0 ? (
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-navy/60">
                      Roles: {p.rolesNeeded.join(" · ")}
                    </p>
                  ) : null}
                  {p.skillsNeeded.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {p.skillsNeeded.slice(0, 6).map((s) => (
                        <li
                          key={s}
                          className="rounded-full border border-navy/15 bg-ivory px-2.5 py-0.5 text-xs text-navy/75"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-4 flex items-center gap-4 border-t border-navy/10 pt-3 text-xs text-navy/60">
                    <span className="inline-flex items-center gap-1">
                      <Users aria-hidden="true" className="h-3.5 w-3.5" />
                      {p._count.collaborators} collaborator{p._count.collaborators === 1 ? "" : "s"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Handshake aria-hidden="true" className="h-3.5 w-3.5" />
                      {p._count.requests} request{p._count.requests === 1 ? "" : "s"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
