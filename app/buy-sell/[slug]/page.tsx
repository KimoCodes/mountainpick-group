import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Package } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { ConditionBadge } from "@/components/listings/ConditionBadge";
import { ListingInquiryForm } from "@/components/forms/ListingInquiryForm";
import { getPublishedListing } from "@/lib/listings";
import {
  formatPrice,
  LISTING_CONDITION_MEANINGS,
  LISTING_STATUS_LABELS,
} from "@/lib/listing-validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublishedListing(slug);
  if (!listing) {
    return pageMetadata({ title: "Buy & Sell", description: "Listings from Mountainpick Group.", path: "/buy-sell" });
  }
  return pageMetadata({ title: listing.title, description: listing.summary, path: `/buy-sell/${listing.slug}` });
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export default async function ListingDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getPublishedListing(slug);
  if (!listing) notFound();

  const body = paragraphs(listing.description);
  const gallery = listing.images.filter((img) => img.url !== listing.coverImage);
  const cover = listing.coverImage ?? listing.images[0]?.url ?? null;
  const price = formatPrice(listing.price, listing.currency);

  return (
    <>
      <section className="bg-navy text-ivory">
        <Container className="py-14 sm:py-16">
          <Link
            href="/buy-sell"
            className="inline-flex items-center gap-1.5 text-sm text-ivory/70 transition-colors hover:text-gold"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All listings
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ConditionBadge condition={listing.condition} onDark />
            {listing.status === "SOLD" ? (
              <span className="bg-navy text-ivory border border-ivory/40 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide">
                {LISTING_STATUS_LABELS.SOLD}
              </span>
            ) : null}
            <span className="text-sm font-medium uppercase tracking-wide text-ivory/60">{listing.category}</span>
            {listing.featured ? (
              <span className="bg-gold px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-navy">
                Featured
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl">{listing.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory/80">{listing.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <p className="text-2xl font-semibold text-gold">
              {price ?? <span className="text-lg font-medium text-ivory/70">Price on request</span>}
            </p>
            {listing.location ? (
              <p className="flex items-center gap-1.5 text-sm text-ivory/60">
                <MapPin aria-hidden="true" className="h-4 w-4" />
                {listing.location}
              </p>
            ) : null}
            {listing.quantity ? (
              <p className="flex items-center gap-1.5 text-sm text-ivory/60">
                <Package aria-hidden="true" className="h-4 w-4" />
                {listing.quantity}
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      {cover ? (
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-navy">
          <Image
            src={cover}
            alt={listing.images[0]?.alt || `${listing.title} image`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-semibold text-navy">About this listing</h2>
            <div className="mt-5 space-y-5 text-[1.05rem] leading-[1.75] text-navy/85">
              {body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {gallery.length > 0 ? (
              <div className="mt-12">
                <h2 className="text-2xl font-semibold text-navy">Images</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {gallery.map((img) => (
                    <div key={img.id} className="relative aspect-[4/3] overflow-hidden border border-navy/10 bg-ivory-200">
                      <Image
                        src={img.url}
                        alt={img.alt || `${listing.title} image`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-12 border-l-4 border-gold bg-ivory-200 px-6 py-6">
              <h2 className="text-xl font-semibold text-navy">How to buy</h2>
              <div className="mt-4 space-y-4 text-[1.02rem] leading-[1.7] text-navy/85">
                <p>
                  Send an inquiry with the quantity you need and your location. We will confirm availability,
                  pricing for your volume, and the collection or delivery arrangement.
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Condition</h2>
              <div className="mt-3">
                <ConditionBadge condition={listing.condition} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">{LISTING_CONDITION_MEANINGS[listing.condition]}</p>
            </div>

            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Details</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Price</dt>
                  <dd className="text-right font-medium text-navy">{price ?? "On request"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Category</dt>
                  <dd className="text-right font-medium text-navy">{listing.category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Condition</dt>
                  <dd className="text-right font-medium text-navy">{listing.condition.replace("_", " ")}</dd>
                </div>
                {listing.quantity ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Quantity</dt>
                    <dd className="text-right font-medium text-navy">{listing.quantity}</dd>
                  </div>
                ) : null}
                {listing.location ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Location</dt>
                    <dd className="text-right font-medium text-navy">{listing.location}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Availability</dt>
                  <dd className="text-right font-medium text-navy">{LISTING_STATUS_LABELS[listing.status]}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Last updated</dt>
                  <dd className="text-right font-medium text-navy">
                    {listing.updatedAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-navy p-6 text-ivory">
              <h2 className="text-lg font-semibold">Interested in this listing?</h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                Tell us the quantity you need and where you are. We will confirm availability and the next steps.
              </p>
              <div className="mt-5">
                <ListingInquiryForm listingSlug={listing.slug} listingTitle={listing.title} />
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
