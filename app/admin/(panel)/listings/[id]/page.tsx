import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/ListingForm";
import { DeleteListingButton } from "@/components/admin/DeleteListingButton";
import { ProductTiersForm } from "@/components/admin/ProductTiersForm";
import { ProductUpdatesForm } from "@/components/admin/ProductUpdatesForm";
import { getListingById } from "@/lib/listings";
import {
  formatPrice,
  isListingCategory,
  LISTING_KIND_LABELS,
  LISTING_STATUS_LABELS,
  type Currency,
} from "@/lib/listing-validation";
import { updateListing } from "../actions";

export const metadata: Metadata = { title: "Edit listing" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const isLive = listing.published && !listing.archived;
  const action = updateListing.bind(null, listing.id);
  const price = formatPrice(listing.price, listing.currency);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{listing.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy/70">
            <span>{LISTING_KIND_LABELS[listing.kind]}</span>
            <span aria-hidden="true">·</span>
            <span>{LISTING_STATUS_LABELS[listing.status]}</span>
            <span aria-hidden="true">·</span>
            <span className={isLive ? "font-medium text-forest" : "font-medium text-navy/70"}>
              {listing.archived ? "Archived" : listing.published ? "Live" : "Draft"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{price ?? "Price on request"}</span>
            <span aria-hidden="true">·</span>
            <span>/{listing.slug}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {isLive ? (
            <Link
              href={`/buy-sell/${listing.slug}`}
              target="_blank"
              className="text-sm font-medium text-forest underline-offset-4 hover:underline"
            >
              View public page ↗
            </Link>
          ) : null}
          <Link href="/admin/listings" className="text-sm text-navy/70 underline-offset-4 hover:underline">
            All listings
          </Link>
        </div>
      </div>

      {!isListingCategory(listing.category) ? (
        <p role="note" className="mt-6 border-l-2 border-gold bg-ivory-200 px-5 py-4 text-sm leading-relaxed">
          This listing is hidden because its category is no longer allowed. Select one of the permitted categories and save before publishing it again.
        </p>
      ) : null}

      <div className="mt-8">
        <ListingForm
          action={action}
          initial={{
            id: listing.id,
            title: listing.title,
            slug: listing.slug,
            category: listing.category,
            status: listing.status,
            condition: listing.condition,
            kind: listing.kind,
            demoUrl: listing.demoUrl,
            licenseTerms: listing.licenseTerms,
            version: listing.version,
            price: listing.price ? listing.price.toString() : "",
            currency: listing.currency as Currency,
            quantity: listing.quantity,
            location: listing.location,
            summary: listing.summary,
            description: listing.description,
            sortOrder: listing.sortOrder,
            featured: listing.featured,
            published: listing.published,
            archived: listing.archived,
            images: listing.images.map((img) => ({ id: img.id, url: img.url })),
          }}
          submitLabel="Save changes"
        />
      </div>

      {listing.kind === "PRODUCT" ? (
        <div className="mt-14 space-y-12 border border-navy/10 bg-white p-6">
          <ProductTiersForm
            listingId={listing.id}
            initial={listing.tiers.map((t) => ({
              id: t.id,
              name: t.name,
              price: t.price.toString(),
              currency: t.currency,
              description: t.description ?? "",
            }))}
          />
          <div className="border-t border-navy/10 pt-8">
            <ProductUpdatesForm
              listingId={listing.id}
              updates={listing.productUpdates.map((u) => ({ id: u.id, version: u.version, notes: u.notes, createdAt: u.createdAt }))}
            />
          </div>
          {listing._count.orders > 0 ? (
            <p className="border-t border-navy/10 pt-4 text-xs text-navy/70">
              {listing._count.orders} order{listing._count.orders === 1 ? "" : "s"} placed for this product — manage them under Orders.
            </p>
          ) : null}
        </div>
      ) : null}

      {listing.inquiries.length > 0 ? (
        <div className="mt-14 border border-navy/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-navy/70">
              Inquiries ({listing.inquiries.length})
            </h2>
            <Link href="/admin/inquiries" className="text-sm font-medium text-forest hover:underline">
              Full inbox
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {listing.inquiries.slice(0, 5).map((inquiry) => (
              <li key={inquiry.id} className="border-b border-navy/10 pb-3 last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-medium">
                    {inquiry.name}{" "}
                    <a href={`mailto:${inquiry.email}`} className="font-normal text-navy/70 underline-offset-2 hover:underline">
                      {inquiry.email}
                    </a>
                  </span>
                  <span className="text-xs text-navy/70">
                    {inquiry.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    {!inquiry.read ? <span className="ml-2 font-semibold text-forest">New</span> : null}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-navy/70">{inquiry.message}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-14 border border-red-800/25 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-900">Danger zone</h2>
        <p className="mt-2 text-sm text-navy/70">
          Deleting removes the listing, its images and all of its inquiries from the site. This cannot be undone.
        </p>
        <div className="mt-4">
          <DeleteListingButton id={listing.id} />
        </div>
      </div>
    </div>
  );
}
