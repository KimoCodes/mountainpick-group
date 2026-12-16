import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Tag } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PillBadge } from "@/components/ui/PillBadge";
import { Reveal } from "@/components/ui/Reveal";

const EXPLORE_SOFTWARE = "/buy-sell?category=Software%20and%20programs";

/** Plain, serialisable listing data — mapped in the page from the database. */
export type FeaturedListing = {
  slug: string;
  title: string;
  summary: string;
  price: string | null;
  featured: boolean;
  sold: boolean;
  product: boolean;
  cover: string | null;
  alt: string;
};

function SoftwareCard({ item }: { item: FeaturedListing }) {
  return (
    <Link
      href={`/buy-sell/${item.slug}`}
      className="home-card group flex h-full flex-col overflow-hidden rounded-[14px] border border-navy/10 bg-white"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy">
        {item.cover ? (
          <Image
            src={item.cover}
            alt={item.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy to-navy-700">
            <span className="text-5xl font-bold text-ivory/25" aria-hidden="true">
              {item.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {item.featured ? (
          <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
            Featured
          </span>
        ) : null}
        {item.sold ? (
          <span className="absolute right-3 top-3 bg-navy px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
            Sold
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {item.product ? (
          <span className="inline-flex w-fit items-center gap-1.5 bg-navy px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
            <Tag aria-hidden="true" className="h-3 w-3" />
            Product
          </span>
        ) : null}
        <h3 className={`font-bold leading-snug text-navy ${item.product ? "mt-4" : "mt-0"} text-lg`}>
          {item.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{item.summary}</p>
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-navy/10 pt-4">
          <span className="text-base font-semibold text-navy">
            {item.price ?? <span className="text-sm font-medium text-navy/70">Price on request</span>}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
            View listing
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Real software listings from the marketplace, with honest empty states. */
export function FeaturedSoftware({ listings }: { listings: FeaturedListing[] }) {
  const fillers = Math.max(0, 3 - listings.length);

  return (
    <section aria-labelledby="featured-heading" className="bg-ivory py-24 text-navy on-light sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal className="max-w-2xl">
            <PillBadge>Featured software</PillBadge>
            <h2
              id="featured-heading"
              className="mt-6 text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.15] tracking-tight"
            >
              Software on the marketplace
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-navy/75">
              See what developers are selling on Tensorafrica right now.
            </p>
          </Reveal>
          <Reveal>
            <Link
              href={EXPLORE_SOFTWARE}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-colors hover:text-navy"
            >
              Browse all software
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </Reveal>
        </div>

        {listings.length === 0 ? (
          <Reveal className="mt-12">
            <div className="rounded-[14px] border border-dashed border-navy/25 bg-white px-6 py-14 text-center">
              <p className="text-xl font-bold text-navy">No software listed yet.</p>
              <p className="mx-auto mt-3 max-w-md text-navy/70">
                Be the first — publish a product or classified and reach buyers on the
                marketplace.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-4">
                <Link
                  href="/sell"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
                >
                  Sell software
                </Link>
                <Link
                  href={EXPLORE_SOFTWARE}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-navy/25 px-7 text-sm font-medium text-navy transition-colors hover:border-forest hover:text-forest"
                >
                  Explore software
                </Link>
              </div>
            </div>
          </Reveal>
        ) : (
          <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item, i) => (
              <li key={item.slug}>
                <Reveal delay={i * 110} className="h-full">
                  <SoftwareCard item={item} />
                </Reveal>
              </li>
            ))}
            {Array.from({ length: fillers }).map((_, i) => (
              <li key={`filler-${i}`}>
                <Reveal delay={(listings.length + i) * 110} className="h-full">
                  <div className="flex h-full flex-col items-start justify-center rounded-[14px] border border-dashed border-navy/25 bg-white/60 p-7">
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-600"
                    >
                      <Tag className="h-6 w-6" strokeWidth={1.8} />
                    </span>
                    <h3 className="mt-5 text-xl font-bold tracking-tight text-navy">
                      Sell your software
                    </h3>
                    <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-navy/75">
                      Built something useful? List it here and put it in front of buyers.
                    </p>
                    <Link
                      href="/sell"
                      className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-forest transition-colors hover:text-navy"
                    >
                      Submit for review
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
