import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";

export default function ListingNotFound() {
  return (
    <>
      <PageHeader title="Listing not found" lead="This listing does not exist or is no longer available." />
      <Section>
        <div className="border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium text-navy">The listing you are looking for cannot be found.</p>
          <p className="mt-2 text-navy/70">It may have been sold, archived or the address may be incorrect.</p>
          <Link
            href="/buy-sell"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Browse all listings
          </Link>
        </div>
      </Section>
    </>
  );
}
