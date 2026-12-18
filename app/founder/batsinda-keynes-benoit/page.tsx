import Image from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Batsinda Keynes Benoit — Co-Founder",
  description:
    "Meet Batsinda Keynes Benoit, co-founder of Tensorafrica.",
  path: "/founder/batsinda-keynes-benoit",
});

export default function FounderPage() {
  const { name, title, photo, photoAlt, profile } = siteConfig.founder;
  const initials =
    name
      ?.split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2) ?? "TF";

  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <header className="relative overflow-hidden bg-[#0B2A7B] px-6 py-20 text-white md:py-28">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[56px] border-[#1F7BF2]/25"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-10 h-60 w-60 rounded-full border-[44px] border-[#6FAEFF]/15"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_22rem]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#6FAEFF]">
              Co-Founder Profile
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              {name ?? "Founder name to be confirmed"}
            </h1>
            <p className="mt-4 text-xl font-medium text-[#6FAEFF]">
              {title ?? "Corporate title to be confirmed"}
            </p>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/75">
              {profile.intro}
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[22rem]">
            <div className="relative aspect-square overflow-hidden rounded-full border-8 border-white/10 bg-[#E8F1FE] shadow-2xl">
              {photo ? (
                <Image
                  src={photo}
                  alt={photoAlt}
                  fill
                  priority
                  sizes="(min-width: 768px) 352px, 90vw"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-[#0B2A7B]">
                  <LogoMark className="h-20 w-20 text-[#1F7BF2]" />
                  <span className="text-xl font-bold">{initials}</span>
                </div>
              )}
            </div>
          </figure>
        </div>
      </header>

      <main>
        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-10 md:grid-cols-[14rem_1fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                  Co-Founder Story
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Building with purpose
                </h2>
              </div>
              <div className="space-y-6 text-lg leading-relaxed text-slate-600">
                {profile.biography.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                Areas of Focus
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                Where {name?.split(/\s+/)[0] ?? "Batsinda"} creates value
              </h2>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {profile.focus.map((item, index) => (
                <article
                  key={item.title}
                  className="group rounded-[2rem] border border-slate-200 bg-[#F1F5FD] p-7 transition hover:-translate-y-1 hover:border-[#1F7BF2]/40 hover:shadow-lg"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0B2A7B] to-[#1F7BF2] text-sm font-bold text-white"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                Experience &amp; Leadership
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                A journey of practical work
              </h2>
            </div>

            <div className="mt-12">
              {profile.experience.map((item, index) => (
                <article
                  key={`${item.role}-${item.organisation}`}
                  className="grid gap-5 border-t border-slate-300 py-10 md:grid-cols-[12rem_1fr]"
                >
                  <div>
                    <span className="text-sm font-semibold text-[#1F7BF2]">
                      {item.period}
                    </span>
                    <p className="mt-2 text-sm text-slate-500">{item.location}</p>
                  </div>
                  <div>
                    <div className="flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F1FE] text-xs font-bold text-[#1F7BF2]"
                      >
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="text-2xl font-bold">{item.role}</h3>
                        <p className="mt-2 font-medium text-[#1F7BF2]">
                          {item.organisation}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-3 text-slate-600">
                      {item.details.map((detail) => (
                        <li key={detail} className="flex gap-3 leading-relaxed">
                          <span
                            aria-hidden="true"
                            className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F7BF2]"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                    {item.technologies ? (
                      <p className="mt-6 rounded-2xl bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                        <span className="font-semibold text-[#0B2A7B]">
                          Technologies:
                        </span>{" "}
                        {item.technologies}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#0B2A7B] px-6 py-16 text-white md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-12 md:grid-cols-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6FAEFF]">
                  Skills
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Capabilities in practice
                </h2>
                <ul className="mt-8 flex flex-wrap gap-3">
                  {profile.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6FAEFF]">
                  Selected Accomplishments
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Work already in motion
                </h2>
                <ul className="mt-8 space-y-4">
                  {profile.accomplishments.map((accomplishment) => (
                    <li
                      key={accomplishment}
                      className="flex gap-4 rounded-2xl bg-white/10 p-5 leading-relaxed text-white/80"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#6FAEFF]"
                      />
                      {accomplishment}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="rounded-[2.5rem] bg-[#E8F1FE] p-8 md:p-12">
              <div className="grid gap-10 md:grid-cols-[1fr_22rem]">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1F7BF2]">
                    Co-Founder Vision
                  </p>
                  <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                    Building impact that lasts
                  </h2>
                  <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
                    {profile.vision}
                  </p>
                  <p className="mt-6 max-w-2xl font-medium leading-relaxed text-[#0B2A7B]">
                    I am committed to learning, experimenting, collaborating,
                    and turning ideas into meaningful impact.
                  </p>
                </div>

                <div className="rounded-[2rem] bg-white p-6">
                  <h3 className="text-xl font-bold">Profiles &amp; Projects</h3>
                  <div className="mt-5 space-y-3">
                    {profile.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-2xl border border-slate-200 p-4 transition hover:border-[#1F7BF2] hover:bg-[#F1F5FD]"
                      >
                        <span className="font-semibold">{link.label}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-slate-500">
                          {link.description}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
