import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { listAllListings } from "@/lib/listings";
import { formatPrice, LISTING_CONDITION_LABELS } from "@/lib/listing-validation";
import { toggleListingFlag } from "./actions";

export const metadata: Metadata = { title: "Listings" };

function FlagButton({ id, flag, active, label }: { id: string; flag: string; active: boolean; label: string }) {
  return (
    <form action={toggleListingFlag} className="inline">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="flag" value={flag} />
      <button
        type="submit"
        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
          active
            ? "border-forest/40 bg-forest/10 text-forest hover:bg-forest/20"
            : "border-navy/20 bg-white text-navy/70 hover:border-navy/40 hover:text-navy"
        }`}
        title={`${active ? "Turn off" : "Turn on"} ${label.toLowerCase()}`}
      >
        {label}
      </button>
    </form>
  );
}

export default async function AdminListingsPage() {
  const listings = await listAllListings();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Buy &amp; Sell listings</h1>
          <p className="mt-1 text-sm text-navy/70">
            {listings.length} {listings.length === 1 ? "listing" : "listings"} in total.
          </p>
        </div>
        <Link
          href="/admin/listings/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No listings yet.</p>
          <p className="mt-2 text-sm text-navy/70">Create your first listing to start the marketplace.</p>
          <Link
            href="/admin/listings/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory hover:bg-navy-700"
          >
            New listing
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/70">
                <th scope="col" className="px-4 py-3 font-semibold">Listing</th>
                <th scope="col" className="px-4 py-3 font-semibold">Price</th>
                <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                <th scope="col" className="px-4 py-3 font-semibold">Condition</th>
                <th scope="col" className="px-4 py-3 font-semibold">Flags</th>
                <th scope="col" className="px-4 py-3 font-semibold">Inq.</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id} className="border-b border-navy/10 last:border-b-0 hover:bg-ivory/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/listings/${listing.id}`} className="font-medium hover:text-forest">
                      {listing.title}
                    </Link>
                    <p className="text-xs text-navy/70">
                      /{listing.slug}
                      {listing.status === "SOLD" ? <span className="ml-2 font-semibold text-navy/70">Sold</span> : null}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-navy/75">
                    {formatPrice(listing.price, listing.currency) ?? <span className="text-navy/70">On request</span>}
                  </td>
                  <td className="px-4 py-3 text-navy/75">{listing.category}</td>
                  <td className="px-4 py-3 text-navy/80">{LISTING_CONDITION_LABELS[listing.condition]}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <FlagButton id={listing.id} flag="published" active={listing.published} label="Live" />
                      <FlagButton id={listing.id} flag="featured" active={listing.featured} label="Featured" />
                      <FlagButton id={listing.id} flag="archived" active={listing.archived} label="Archived" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-navy/75">
                    {listing._count.inquiries > 0 ? (
                      <Link href="/admin/inquiries" className="font-medium text-forest hover:underline">
                        {listing._count.inquiries}
                      </Link>
                    ) : (
                      <span className="text-navy/70">0</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {listing.published && !listing.archived ? (
                        <Link href={`/buy-sell/${listing.slug}`} target="_blank" className="text-xs text-navy/70 hover:text-forest">
                          View ↗
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/listings/${listing.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-navy hover:text-forest"
                      >
                        <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
