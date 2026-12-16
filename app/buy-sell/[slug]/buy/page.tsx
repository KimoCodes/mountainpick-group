import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { getSession } from "@/lib/admin-auth";
import { getPublishedListing } from "@/lib/listings";
import { formatPrice } from "@/lib/listing-validation";
import { isOrderable } from "@/lib/order-validation";
import { CheckoutForm } from "@/components/forms/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Checkout",
  description: "Place your order for a Tensorafrica product. Payment is arranged offline.",
  path: "/buy-sell",
});

export default async function BuyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getPublishedListing(slug);
  const orderable =
    listing &&
    listing.kind === "PRODUCT" &&
    isOrderable({
      published: listing.published,
      archived: listing.archived,
      status: listing.status,
      kind: listing.kind,
      hasPrice: Boolean(listing.price),
      hasTiers: listing.tiers.length > 0,
    });
  if (!listing || !orderable) notFound();

  const session = await getSession();
  const cover = listing.coverImage ?? listing.images[0]?.url ?? null;
  const price = formatPrice(listing.price, listing.currency);
  const hasTiers = listing.tiers.length > 0;

  return (
    <>
      <div className="border-b border-navy/10 bg-ivory">
        <Container className="py-4">
          <Link
            href={`/buy-sell/${listing.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-navy/70 transition-colors hover:text-navy"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to {listing.title}
          </Link>
        </Container>
      </div>

      <Section>
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">Checkout</p>
          <h1 className="mt-2 text-3xl font-semibold text-navy">Place your order</h1>
          <p className="mt-3 max-w-2xl text-navy/70">
            No payment is taken online — after you order, our team arranges payment offline and then fulfils the
            order with your license key and download.
          </p>

          <div className="mt-8 flex flex-wrap items-start gap-5 border border-navy/10 bg-white p-5">
            {cover ? (
              <div className="relative h-20 w-28 shrink-0 overflow-hidden border border-navy/10 bg-ivory-200">
                <Image src={cover} alt="" fill sizes="112px" className="object-cover" unoptimized />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold text-navy">{listing.title}</p>
              <p className="mt-1 text-sm text-navy/70">
                {hasTiers ? "Choose a pricing tier below" : "Base price"}
                {price ? ` · ${price}` : ""}
                {listing.version ? ` · Version ${listing.version}` : ""}
              </p>
            </div>
          </div>

          {session ? (
            <div className="mt-6">
              <CheckoutForm
                slug={listing.slug}
                tiers={listing.tiers.map((t) => ({
                  id: t.id,
                  name: t.name,
                  price: formatPrice(t.price, t.currency) ?? "",
                  rawPrice: t.price.toString(),
                  currency: t.currency,
                  description: t.description ?? "",
                }))}
                hasBasePrice={Boolean(listing.price)}
                basePrice={price ?? ""}
                licenseTerms={listing.licenseTerms}
              />
            </div>
          ) : (
            <div className="mt-6 border-l-4 border-gold bg-ivory-200 px-6 py-6">
              <h2 className="text-xl font-semibold text-navy">Sign in to order</h2>
              <p className="mt-2 text-navy/80">
                Orders are tied to your account so your license key and downloads stay available in your dashboard.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex min-h-11 items-center justify-center border border-navy/30 px-6 text-sm font-medium text-navy transition-colors hover:bg-white"
                >
                  Create an account
                </Link>
              </div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
