import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { LogoMark } from "@/components/brand/Logo";

/**
 * Fixed 4:5 frame. To go live, set founder.photo / name / title in lib/site-config.ts.
 * No layout change is needed.
 */
export function FounderPortrait() {
  const { name, title, photo, photoAlt } = siteConfig.founder;
  const confirmed = Boolean(photo);

  return (
    <figure className="mx-auto w-full max-w-sm lg:max-w-none">
      <div className="relative">
        <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-full w-full border border-gold/60" />
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-navy-700">
          {confirmed ? (
            <Image
              src={photo as string}
              alt={photoAlt}
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover object-top"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center text-ivory/70">
              <LogoMark className="h-14 w-14 text-gold/70" />
              <p className="text-sm leading-relaxed">
                Founder portrait to be supplied.
                <br />
                Placeholder. Not a depiction of any person.
              </p>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-6 border-l-2 border-gold pl-4">
        <p className="font-heading text-lg font-semibold text-ivory">{name ?? "Founder name to be confirmed"}</p>
        <p className="text-sm text-ivory/70">{title ?? "Corporate title to be confirmed"}</p>
        <Link
          href={`/founder/${siteConfig.founder.slug}`}
          className="mt-3 inline-flex text-sm font-medium text-gold underline underline-offset-4 hover:text-ivory"
        >
          View founder profile
        </Link>
      </figcaption>
    </figure>
  );
}
