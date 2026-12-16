import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { formatPrice, LISTING_STATUS_LABELS } from "@/lib/listing-validation";
import type { Listing, ListingImage } from "@/lib/generated/prisma/client";

type ListingWithImages = Listing & { images: ListingImage[] };

export function ListingCard({ listing }: { listing: ListingWithImages }) {
  const cover = listing.coverImage ?? listing.images[0]?.url ?? null;
  const alt = listing.images[0]?.alt || `${listing.title} listing`;
  const price = formatPrice(listing.price, listing.currency);

  return (
    <Link
      href={`/buy-sell/${listing.slug}`}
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
              {listing.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {listing.featured ? (
          <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
            Featured
          </span>
        ) : null}
        {listing.status === "SOLD" ? (
          <span className="absolute right-3 top-3 bg-navy px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
            {LISTING_STATUS_LABELS.SOLD}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-xs font-medium uppercase tracking-wide text-navy/70">{listing.category}</span>
          {listing.kind === "PRODUCT" ? (
            <span className="bg-navy px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
              Product
            </span>
          ) : null}
        </div>
        <h2 className="mt-3 text-lg font-semibold leading-snug text-navy">{listing.title}</h2>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-navy/75 line-clamp-3">{listing.summary}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span className="text-base font-semibold text-navy">
            {price ?? <span className="text-sm font-medium text-navy/70">Price on request</span>}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest">
            View listing
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
