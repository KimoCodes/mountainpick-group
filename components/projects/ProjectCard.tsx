import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import type { Project, ProjectImage } from "@/lib/generated/prisma/client";

type ProjectWithImages = Project & { images: ProjectImage[] };

export function ProjectCard({ project }: { project: ProjectWithImages }) {
  const cover = project.coverImage ?? project.images[0]?.url ?? null;
  const alt = project.images[0]?.alt || `${project.title} project`;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden border border-navy/10 bg-white transition-shadow duration-200 hover:shadow-[0_12px_32px_-16px_rgba(21,45,60,0.35)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
        {cover ? (
          <Image
            src={cover}
            alt={alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-navy-700">
            <span className="text-5xl font-semibold text-ivory/30" aria-hidden="true">
              {project.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {project.featured ? (
          <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={project.status} />
          <span className="text-xs font-medium uppercase tracking-wide text-navy/70">{project.category}</span>
        </div>
        <h2 className="mt-3 text-lg font-semibold leading-snug text-navy">{project.title}</h2>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{project.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-forest">
          View project
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
