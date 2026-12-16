import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { getPublishedPartner } from "@/lib/partners";
import { PROJECT_STATUS_LABELS } from "@/lib/project-validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const partner = await getPublishedPartner(slug);
  if (!partner) {
    return pageMetadata({ title: "Partners", description: "Partners of Tensorafrica.", path: "/partners" });
  }
  return pageMetadata({
    title: partner.name,
    description: partner.description.replace(/\s+/g, " ").slice(0, 160),
    path: `/partners/${partner.slug}`,
  });
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function PartnerDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await getPublishedPartner(slug);
  if (!partner) notFound();

  const body = paragraphs(partner.description);

  return (
    <>
      <section className="bg-navy text-ivory">
        <Container className="py-14 sm:py-16">
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 text-sm text-ivory/70 transition-colors hover:text-gold"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All partners
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium uppercase tracking-wide text-ivory/60">{partner.category}</span>
            {partner.collaborationType ? (
              <span className="border border-ivory/30 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory/80">
                {partner.collaborationType}
              </span>
            ) : null}
            {partner.featured ? (
              <span className="bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
                Featured
              </span>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            {partner.logoUrl ? (
              <div className="border border-ivory/20 bg-ivory p-3">
                <Image
                  src={partner.logoUrl}
                  alt={`${partner.name} logo`}
                  width={192}
                  height={96}
                  className="h-20 w-40 object-contain"
                />
              </div>
            ) : null}
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] sm:text-5xl">{partner.name}</h1>
          </div>

          {partner.website ? (
            <a
              href={partner.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 bg-gold px-6 text-sm font-semibold text-navy transition-colors hover:bg-[#dcc799]"
            >
              Visit website
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
            </a>
          ) : null}
        </Container>
      </section>

      <Section>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-xl font-semibold">About {partner.name}</h2>
            <div className="mt-4 space-y-4">
              {body.map((para, i) => (
                <p key={i} className="leading-relaxed text-navy/80">
                  {para}
                </p>
              ))}
            </div>
          </div>
          <aside>
            <h2 className="text-xl font-semibold">Partnership details</h2>
            <dl className="mt-4 space-y-4 border border-navy/10 bg-white p-5 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-navy/70">Category</dt>
                <dd className="mt-1 text-navy">{partner.category}</dd>
              </div>
              {partner.collaborationType ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-navy/70">Collaboration type</dt>
                  <dd className="mt-1 text-navy">{partner.collaborationType}</dd>
                </div>
              ) : null}
              {partner.website ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-navy/70">Website</dt>
                  <dd className="mt-1">
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-forest underline-offset-4 hover:underline"
                    >
                      {partner.website.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </aside>
        </div>

        {partner.projects.length > 0 ? (
          <div className="mt-14">
            <h2 className="text-xl font-semibold">Joint projects</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {partner.projects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group flex flex-col border border-navy/10 bg-white p-5 transition-shadow hover:shadow-[0_12px_32px_-16px_rgba(21,45,60,0.35)]"
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-navy/70">
                    {PROJECT_STATUS_LABELS[project.status]}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-navy group-hover:text-forest">
                    {project.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{project.summary}</p>
                  <span className="mt-4 text-sm font-medium text-forest">View project →</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </Section>
    </>
  );
}
