import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { ListingCard } from "@/components/listings/ListingCard";
import { listPublishedListings } from "@/lib/listings";
import {
  LISTING_CATEGORIES,
  LISTING_KINDS,
  LISTING_POLICY_NOTICE,
  parseListingFilters,
  hasActiveFilters,
} from "@/lib/listing-validation";

export const metadata: Metadata = pageMetadata({
  title: "Buy & Sell",
  description:
    "Explore businesses, projects, software and programs available for sale through Tensorafrica.",
  path: "/buy-sell",
});

const inputBase =
  "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

export default async function BuySellPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseListingFilters(await searchParams);
  const listings = await listPublishedListings(filters);
  const filtering = hasActiveFilters(filters);

  return (
    <>
      <PageHeader
        title="Buy & Sell"
        lead="Explore businesses and projects, software and programs available for sale."
      />
      <div className="border-b border-navy/10 bg-ivory">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p role="note" className="max-w-3xl text-sm text-navy/80">{LISTING_POLICY_NOTICE}</p>
          <Link
            href="/sell"
            className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Submit for review
          </Link>
        </Container>
      </div>
      <Section>
        {/* Filters — plain GET form, works without JavaScript */}
        <form
          method="get"
          action="/buy-sell"
          className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
          aria-label="Filter listings"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
            <div>
              <label htmlFor="q" className="text-sm font-medium text-navy">
                Search
              </label>
              <div className="relative">
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={filters.q}
                  maxLength={100}
                  placeholder="Title, keyword or location"
                  className={`${inputBase} pr-10`}
                />
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/70"
                />
              </div>
            </div>
            <div>
              <label htmlFor="kind" className="text-sm font-medium text-navy">
                Type
              </label>
              <select id="kind" name="kind" defaultValue={filters.kind ?? ""} className={inputBase}>
                <option value="">Everything</option>
                {LISTING_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k === "PRODUCT" ? "Products" : "Classifieds"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="category" className="text-sm font-medium text-navy">
                Category
              </label>
              <select id="category" name="category" defaultValue={filters.category ?? ""} className={inputBase}>
                <option value="">All categories</option>
                {LISTING_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex h-full flex-col justify-end">
              <button
                type="submit"
                className="inline-flex min-h-[46px] items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
              >
                Apply filters
              </button>
            </div>
          </div>
          {filtering ? (
            <div className="mt-4 flex justify-end">
              <Link href="/buy-sell" className="text-sm font-medium text-forest underline underline-offset-4">
                Clear filters
              </Link>
            </div>
          ) : null}
        </form>

        {listings.length === 0 ? (
          <div className="border border-navy/10 bg-white px-6 py-14 text-center">
            <p className="text-lg font-medium text-navy">No listings match your filters.</p>
            <p className="mt-2 text-navy/70">Try a different search term or category.</p>
            <Link
              href="/buy-sell"
              className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Show all listings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
