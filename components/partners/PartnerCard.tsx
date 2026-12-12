import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export type PartnerCardData = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  category: string;
  collaborationType: string | null;
  description: string;
  featured: boolean;
};

export function PartnerCard({ partner }: { partner: PartnerCardData }) {
  return (
    <article className="group relative flex flex-col border border-navy/10 bg-white p-5 transition-shadow duration-200 hover:shadow-[0_12px_32px_-16px_rgba(21,45,60,0.35)]">
      {partner.featured ? (
        <span className="absolute right-4 top-4 bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
          Featured
        </span>
      ) : null}

      <div className="flex h-16 w-32 items-center justify-center overflow-hidden border border-navy/10 bg-ivory">
        {partner.logoUrl ? (
          <Image src={partner.logoUrl} alt={`${partner.name} logo`} width={128} height={64} className="h-full w-full object-contain p-1.5" />
        ) : (
          <span className="text-3xl font-semibold text-navy/25" aria-hidden="true">
            {partner.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-wide text-navy/70">
        <span>{partner.category}</span>
        {partner.collaborationType ? (
          <>
            <span aria-hidden="true">·</span>
            <span>{partner.collaborationType}</span>
          </>
        ) : null}
      </div>

      <h2 className="mt-2 text-lg font-semibold leading-snug text-navy">
        <Link href={`/partners/${partner.slug}`} className="after:absolute after:inset-0 after:content-['']">
          {partner.name}
        </Link>
      </h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{partner.description}</p>

      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest">
          View profile
          <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
