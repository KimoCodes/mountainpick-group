import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { ListingInquiryForm } from "@/components/forms/ListingInquiryForm";
import { ConditionBadge } from "@/components/listings/ConditionBadge";
import { getPublishedListing } from "@/lib/listings";
import {
  formatPrice,
  LISTING_STATUS_LABELS,
} from "@/lib/listing-validation";
import { isOrderable } from "@/lib/order-validation";
import { MARKETPLACE_COMMISSION_PERCENT } from "@/lib/commission";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublishedListing(slug);
  if (!listing) {
    return pageMetadata({ title: "Buy & Sell", description: "Listings from Tensorafrica.", path: "/buy-sell" });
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
  const isProduct = listing.kind === "PRODUCT";
  const hasTiers = listing.tiers.length > 0;
  const lowestTier = hasTiers
    ? listing.tiers.reduce((min, t) => (Number(t.price) < Number(min.price) ? t : min), listing.tiers[0])
    : null;
  // When a product has no base price, show the cheapest tier instead.
  const heroPrice = price ?? (isProduct && lowestTier ? formatPrice(lowestTier.price, lowestTier.currency) : null);
  const fromTier = !price && isProduct && lowestTier;
  const orderable = isOrderable({
    published: listing.published,
    archived: listing.archived,
    status: listing.status,
    kind: listing.kind,
    hasPrice: Boolean(listing.price),
    hasTiers,
  });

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
            {listing.status === "SOLD" ? (
              <span className="bg-navy text-ivory border border-ivory/40 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide">
                {LISTING_STATUS_LABELS.SOLD}
              </span>
            ) : null}
            {isProduct ? (
              <span className="border border-ivory/40 bg-ivory/10 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ivory">
                Product
              </span>
            ) : (
              <ConditionBadge condition={listing.condition} onDark />
            )}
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
              {fromTier ? <span className="text-lg font-medium text-ivory/70">From </span> : null}
              {heroPrice ?? <span className="text-lg font-medium text-ivory/70">Price on request</span>}
            </p>
            {isProduct && listing.version ? (
              <p className="text-sm text-ivory/60">Version {listing.version}</p>
            ) : null}
            {listing.location ? (
              <p className="flex items-center gap-1.5 text-sm text-ivory/60">
                <MapPin aria-hidden="true" className="h-4 w-4" />
                {listing.location}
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
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-semibold text-navy">About this listing</h2>
            <div className="mt-5 space-y-5 text-[1.05rem] leading-[1.75] text-navy/85">
              {body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {gallery.length > 0 ? (
              <div className="mt-12">
                <h2 className="text-2xl font-semibold text-navy">{isProduct ? "Screenshots" : "Images"}</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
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

            {isProduct && hasTiers ? (
              <div className="mt-12">
                <h2 className="text-2xl font-semibold text-navy">Pricing</h2>
                <ul className="mt-5 divide-y divide-navy/10 border border-navy/10 bg-white">
                  {listing.tiers.map((tier) => (
                    <li key={tier.id} className="flex flex-wrap items-baseline justify-between gap-3 px-5 py-4">
                      <div>
                        <p className="font-medium text-navy">{tier.name}</p>
                        {tier.description ? <p className="mt-0.5 text-sm text-navy/70">{tier.description}</p> : null}
                      </div>
                      <p className="font-semibold text-navy">{formatPrice(tier.price, tier.currency)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {isProduct && listing.licenseTerms ? (
              <div className="mt-12 border-l-4 border-gold bg-ivory-200 px-6 py-6">
                <h2 className="text-xl font-semibold text-navy">License terms</h2>
                <p className="mt-3 whitespace-pre-wrap text-[1.02rem] leading-relaxed text-navy/85">{listing.licenseTerms}</p>
                <p className="mt-3 text-sm text-navy/70">You will be asked to accept these terms at checkout.</p>
              </div>
            ) : null}

            {isProduct && listing.productUpdates.length > 0 ? (
              <div className="mt-12">
                <h2 className="text-2xl font-semibold text-navy">What&apos;s new</h2>
                <ul className="mt-5 space-y-4">
                  {listing.productUpdates.map((update) => (
                    <li key={update.id} className="border-b border-navy/10 pb-4 last:border-b-0 last:pb-0">
                      <p className="text-sm font-semibold text-navy">
                        {update.version}
                        <span className="ml-2 font-normal text-navy/70">
                          {update.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-navy/75">{update.notes}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-12 border-l-4 border-gold bg-ivory-200 px-6 py-6">
              <h2 className="text-xl font-semibold text-navy">{isProduct ? "How ordering works" : "How to buy"}</h2>
              <div className="mt-4 space-y-4 text-[1.02rem] leading-[1.7] text-navy/85">
                {isProduct ? (
                  <>
                    <p>
                      Sign in and place your order — payment is arranged offline with our team, no card details are
                      entered here. Once we fulfil the order your license key and download appear on your order page.
                    </p>
                    <p className="text-sm text-navy/70">
                      Prefer to ask first? Send an inquiry below and we will follow up.
                    </p>
                  </>
                ) : (
                  <p>
                    Send an inquiry to request more information about this opportunity. We will follow up with the
                    relevant details and next steps.
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="border border-navy/10 bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-navy/70">Details</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Price</dt>
                  <dd className="text-right font-medium text-navy">
                    {fromTier ? `From ${heroPrice}` : (heroPrice ?? "On request")}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-navy/70">Category</dt>
                  <dd className="text-right font-medium text-navy">{listing.category}</dd>
                </div>
                {!isProduct ? (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-navy/70">Condition</dt>
                    <dd>
                      <ConditionBadge condition={listing.condition} />
                    </dd>
                  </div>
                ) : null}
                {isProduct && listing.version ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Version</dt>
                    <dd className="text-right font-medium text-navy">{listing.version}</dd>
                  </div>
                ) : null}
                {isProduct && listing.demoUrl ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Demo</dt>
                    <dd className="text-right">
                      <a
                        href={listing.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-forest underline-offset-4 hover:underline"
                      >
                        Try the demo
                        <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                    </dd>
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
                {listing.submitter?.developerProfile ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-navy/70">Seller</dt>
                    <dd className="text-right">
                      <Link
                        href={`/developers/${listing.submitter.id}`}
                        className="font-medium text-forest underline-offset-4 hover:underline"
                      >
                        {listing.submitter.name}
                      </Link>
                    </dd>
                  </div>
                ) : null}
              </dl>
              <p className="mt-4 border-t border-navy/10 pt-3 text-xs leading-relaxed text-navy/60">
                Tensorafrica charges sellers a fixed {MARKETPLACE_COMMISSION_PERCENT}% commission on completed sales —
                buyers and investors pay nothing extra.
              </p>
            </div>

            {isProduct && orderable ? (
              <div className="bg-navy p-6 text-ivory">
                <h2 className="text-lg font-semibold">Get this product</h2>
                <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                  {hasTiers
                    ? "Choose your pricing tier at checkout. Payment is arranged offline."
                    : "Payment is arranged offline — no card details are entered here."}
                </p>
                <p className="mt-4 text-2xl font-semibold text-gold">
                  {fromTier ? <span className="text-sm font-medium text-ivory/70">From </span> : null}
                  {heroPrice ?? ""}
                </p>
                <Link
                  href={`/buy-sell/${listing.slug}/buy`}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center bg-gold px-6 text-sm font-semibold text-navy transition-colors hover:bg-gold/90"
                >
                  Buy now
                </Link>
                <p className="mt-3 text-xs leading-relaxed text-ivory/60">
                  Signed-in buyers only. Your license key and download appear on your order page once fulfilled.
                </p>
              </div>
            ) : null}

            <div className="bg-navy p-6 text-ivory">
              <h2 className="text-lg font-semibold">{isProduct ? "Questions before buying?" : "Interested in this listing?"}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                {isProduct
                  ? "Ask anything about the product and we will follow up."
                  : "Tell us what information you need and we will follow up with the next steps."}
              </p>
              <div className="mt-5">
                <ListingInquiryForm listingSlug={listing.slug} listingTitle={listing.title} />
              </div>
            </div>

            {isProduct ? (
              <p className="text-sm text-navy/70">
                Already own this product?{" "}
                <Link href={`/dashboard/support/new?listingId=${listing.id}`} className="font-medium text-forest underline-offset-4 hover:underline">
                  Open a support ticket
                </Link>{" "}
                and we will help in the thread.
              </p>
            ) : null}
          </aside>
        </div>
      </Section>
    </>
  );
}
