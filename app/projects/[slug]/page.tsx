import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, MapPin } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { StatusBadge } from "@/components/projects/StatusBadge";
import { getPublishedProject } from "@/lib/projects";
import { PROJECT_STATUS_MEANINGS } from "@/lib/project-validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) {
    return pageMetadata({ title: "Projects", description: "Project portfolio of Tensorafrica.", path: "/projects" });
  }
  return pageMetadata({ title: project.title, description: project.summary, path: `/projects/${project.slug}` });
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  const body = paragraphs(project.description);
  const opportunity = project.opportunities ? paragraphs(project.opportunities) : [];
  const gallery = project.images.filter((img) => img.url !== project.coverImage);
  const cover = project.coverImage ?? project.images[0]?.url ?? null;

  return (
    <>
      <section className="bg-navy text-ivory">
        <Container className="py-14 sm:py-16">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-ivory/70 transition-colors hover:text-gold"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All projects
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <StatusBadge status={project.status} />
            <span className="text-sm font-medium uppercase tracking-wide text-ivory/60">{project.category}</span>
            {project.featured ? (
              <span className="bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
                Featured
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl">{project.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory/80">{project.summary}</p>
          {project.location ? (
            <p className="mt-4 flex items-center gap-1.5 text-sm text-ivory/60">
              <MapPin aria-hidden="true" className="h-4 w-4" />
              {project.location}
            </p>
          ) : null}
        </Container>
      </section>

      {cover ? (
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-navy">
          <Image
            src={cover}
            alt={project.images[0]?.alt || `${project.title} cover image`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <Section>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-semibold text-navy">About this project</h2>
            <div className="mt-5 space-y-5 text-[1.05rem] leading-[1.75] text-navy/85">
              {body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {opportunity.length > 0 ? (
              <div className="mt-12 border-l-4 border-gold bg-ivory-200 px-6 py-6">
                <h2 className="text-xl font-semibold text-navy">Opportunities</h2>
                <div className="mt-4 space-y-4 text-[1.02rem] leading-[1.7] text-navy/85">
                  {opportunity.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            ) : null}

            {gallery.length > 0 ? (
              <div className="mt-12">
                <h2 className="text-2xl font-semibold text-navy">Images</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gallery.map((img) => (
                    <div key={img.id} className="relative aspect-[4/3] overflow-hidden border border-navy/10 bg-ivory-200">
                      <Image
                        src={img.url}
                        alt={img.alt || `${project.title} image`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Status</h2>
              <div className="mt-3">
                <StatusBadge status={project.status} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">{PROJECT_STATUS_MEANINGS[project.status]}</p>
            </div>

            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Details</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Category</dt>
                  <dd className="text-right font-medium text-navy">{project.category}</dd>
                </div>
                {project.location ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Location</dt>
                    <dd className="text-right font-medium text-navy">{project.location}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Last updated</dt>
                  <dd className="text-right font-medium text-navy">
                    {project.updatedAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                  </dd>
                </div>
              </dl>
            </div>

            {project.documents.length > 0 ? (
              <div className="border border-navy/10 bg-white p-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Documentation</h2>
                <ul className="mt-3 space-y-2">
                  {project.documents.map((doc) => (
                    <li key={doc.id}>
                      <a
                        href={doc.url}
                        download
                        className="flex items-center gap-3 border border-navy/10 bg-ivory px-4 py-3 text-sm font-medium text-navy transition-colors hover:bg-ivory-200"
                      >
                        <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-forest" />
                        <span className="flex-1">{doc.title}</span>
                        {doc.fileType ? (
                          <span className="text-xs uppercase text-navy/70">{doc.fileType}</span>
                        ) : null}
                        <Download aria-hidden="true" className="h-4 w-4 shrink-0 text-navy/70" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="bg-navy p-6 text-ivory">
              <h2 className="text-lg font-semibold">Interested in this project?</h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                Tell us whether you would like to invest, acquire, partner or learn more. We will respond with the
                relevant details.
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <Link
                  href={`/contact?project=${project.slug}`}
                  className="inline-flex min-h-12 items-center justify-center bg-gold px-6 text-sm font-medium text-navy transition-colors hover:bg-[#dcc799]"
                >
                  Enquire about this project
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex min-h-12 items-center justify-center border border-ivory/50 px-6 text-sm font-medium text-ivory transition-colors hover:border-gold hover:text-gold"
                >
                  Browse all projects
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
