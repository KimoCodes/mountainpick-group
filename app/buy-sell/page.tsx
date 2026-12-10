import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/ui/Section";
import { ListingCard } from "@/components/listings/ListingCard";
import { ConditionBadge } from "@/components/listings/ConditionBadge";
import { listPublishedListings, getListingsFacets } from "@/lib/listings";
import {
  LISTING_CONDITIONS,
  LISTING_CONDITION_LABELS,
  parseListingFilters,
  hasActiveFilters,
} from "@/lib/listing-validation";

export const metadata: Metadata = pageMetadata({
  title: "Buy & Sell",
  description:
    "Browse goods and assets available from Mountainpick Group: equipment, produce, vehicles and more, with clear condition, pricing and location details.",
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
  const [listings, facets] = await Promise.all([listPublishedListings(filters), getListingsFacets()]);
  const filtering = hasActiveFilters(filters);

  return (
    <>
      <PageHeader
        title="Buy & Sell"
        lead="Goods, equipment and assets offered by Mountainpick Group and its ventures — with clear condition, pricing and location details."
      />
      <div className="border-b border-navy/10 bg-ivory">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="text-sm text-navy/80">
            Something of your own to sell? Submit a project or item for review and we will take it to our buyers.
          </p>
          <Link
            href="/sell"
            className="inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Submit a project to sell
          </Link>
        </Container>
      </div>
      <Section>
        {/* Condition legend */}
        <ul className="mb-10 flex flex-wrap gap-3" aria-label="Item conditions">
          {LISTING_CONDITIONS.map((condition) => {
            const count = facets.conditionCounts.get(condition) ?? 0;
            if (count === 0) return null;
            return (
              <li key={condition} className="flex items-center gap-2">
                <ConditionBadge condition={condition} />
                <span className="text-sm text-navy/70">
                  {count} {count === 1 ? "listing" : "listings"}
                  <span className="sr-only"> with this condition</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Filters — plain GET form, works without JavaScript */}
        <form
          method="get"
          action="/buy-sell"
          className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
          aria-label="Filter listings"
        >
          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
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
              <label htmlFor="category" className="text-sm font-medium text-navy">
                Category
              </label>
              <select id="category" name="category" defaultValue={filters.category ?? ""} className={inputBase}>
                <option value="">All categories</option>
                {facets.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="condition" className="text-sm font-medium text-navy">
                Condition
              </label>
              <select id="condition" name="condition" defaultValue={filters.condition ?? ""} className={inputBase}>
                <option value="">All conditions</option>
                {LISTING_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {LISTING_CONDITION_LABELS[c]}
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
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-navy/80">
              <input
                type="checkbox"
                name="featured"
                value="1"
                defaultChecked={filters.featured}
                className="h-4 w-4 border-navy/30"
              />
              Featured listings only
            </label>
            {filtering ? (
              <Link href="/buy-sell" className="text-sm font-medium text-forest underline underline-offset-4">
                Clear filters
              </Link>
            ) : null}
          </div>
        </form>

        {listings.length === 0 ? (
          <div className="border border-navy/10 bg-white px-6 py-14 text-center">
            <p className="text-lg font-medium text-navy">No listings match your filters.</p>
            <p className="mt-2 text-navy/70">Try a different search term, category or condition.</p>
            <Link
              href="/buy-sell"
              className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
            >
              Show all listings
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
