import Link from "next/link";
import { FounderPortrait } from "@/components/ui/FounderPortrait";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Founder Profile",
  description:
    "Meet Batsinda Keynes Benoit, founder and owner of Tensorafrica, and explore his work, skills, and accomplishments.",
  path: "/founder",
});

export default function FounderPage() {
  const { profile } = siteConfig.founder;

  return (
    <>
      <PageHeader
        title="Founder Profile"
        lead="Entrepreneurship, software engineering, and a commitment to building solutions that create lasting impact."
      />

      <Section>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[22rem_1fr] lg:gap-20">
          <FounderPortrait />
          <div className="max-w-3xl">
            <p className="text-xl font-medium leading-relaxed text-navy">{profile.intro}</p>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-navy/80">
              {profile.biography.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section tone="sand" labelledBy="focus-heading">
        <SectionHeading id="focus-heading" lead="Areas where I concentrate my work and continue to develop my capabilities.">
          What I Do
        </SectionHeading>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {profile.focus.map((item) => (
            <article key={item.title} className="border-t-2 border-gold pt-5">
              <h3 className="text-xl font-semibold text-navy">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-navy/75">{item.description}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="experience-heading">
        <SectionHeading id="experience-heading" lead="A record of practical work, learning, and entrepreneurial development.">
          Experience &amp; Leadership
        </SectionHeading>
        <div className="mt-12 space-y-12">
          {profile.experience.map((item) => (
            <article key={`${item.role}-${item.organisation}`} className="border-l-2 border-gold pl-6 sm:pl-8">
              <h3 className="text-2xl font-semibold text-navy">{item.role}</h3>
              <p className="mt-2 font-medium text-forest">{item.organisation}</p>
              <p className="mt-1 text-sm text-navy/65">
                {item.location} &middot; {item.period}
              </p>
              <ul className="mt-5 space-y-2 leading-relaxed text-navy/80">
                {item.details.map((detail) => (
                  <li key={detail} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              {item.technologies ? (
                <p className="mt-5 text-sm leading-relaxed text-navy/70">
                  <span className="font-semibold text-navy">Technologies:</span> {item.technologies}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </Section>

      <Section tone="navy" labelledBy="skills-heading">
        <SectionHeading id="skills-heading">Skills</SectionHeading>
        <ul className="mt-10 flex flex-wrap gap-3">
          {profile.skills.map((skill) => (
            <li key={skill} className="border border-gold/60 px-4 py-2 text-sm font-medium text-ivory">
              {skill}
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="accomplishments-heading">
        <SectionHeading id="accomplishments-heading">Selected Accomplishments</SectionHeading>
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {profile.accomplishments.map((accomplishment) => (
            <li key={accomplishment} className="border border-navy/15 bg-white p-6 leading-relaxed text-navy/80">
              {accomplishment}
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="forest" labelledBy="vision-heading">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_22rem] lg:items-end">
          <div>
            <SectionHeading id="vision-heading">My Vision</SectionHeading>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ivory/85">{profile.vision}</p>
            <p className="mt-6 max-w-3xl font-medium leading-relaxed text-gold">
              I am committed to learning, experimenting, collaborating, and turning ideas into meaningful impact.
            </p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-ivory">Profiles &amp; Projects</h2>
            <div className="mt-5 space-y-4">
              {profile.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block border-b border-ivory/25 pb-4 text-ivory hover:border-gold hover:text-gold"
                >
                  <span className="font-medium">{link.label}</span>
                  <span className="mt-1 block text-sm text-ivory/65">{link.description}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
