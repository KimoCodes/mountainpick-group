import type { Metadata } from "next";
import Link from "next/link";
import { DeleteInquiryButton } from "@/components/admin/DeleteInquiryButton";
import { listInboxInquiries, getInboxStats } from "@/lib/listings";
import { toggleInquiryRead } from "./actions";

export const metadata: Metadata = { title: "Inquiries" };

function ReadButton({ id, read }: { id: string; read: boolean }) {
  return (
    <form action={toggleInquiryRead} className="inline">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
          read
            ? "border-navy/20 bg-white text-navy/70 hover:border-navy/40 hover:text-navy"
            : "border-forest/40 bg-forest/10 text-forest hover:bg-forest/20"
        }`}
        title={read ? "Mark as unread" : "Mark as read"}
      >
        {read ? "Read" : "New"}
      </button>
    </form>
  );
}

export default async function AdminInquiriesPage() {
  const [inquiries, stats] = await Promise.all([listInboxInquiries(), getInboxStats()]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Listing inquiries</h1>
          <p className="mt-1 text-sm text-navy/70">
            {stats.total} {stats.total === 1 ? "inquiry" : "inquiries"} in total
            {stats.unread > 0 ? (
              <span className="ml-1 font-medium text-forest">
                · {stats.unread} unread
              </span>
            ) : null}
            .
          </p>
        </div>
        <Link href="/admin/listings" className="text-sm font-medium text-navy/70 underline-offset-4 hover:underline">
          All listings
        </Link>
      </div>

      {inquiries.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No inquiries yet.</p>
          <p className="mt-2 text-sm text-navy/70">Inquiries sent from listing pages will appear here.</p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {inquiries.map((inquiry) => (
            <article
              key={inquiry.id}
              className={`border bg-white p-5 ${inquiry.read ? "border-navy/10" : "border-forest/40"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-medium text-navy">{inquiry.name}</span>
                    <a
                      href={`mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: ${inquiry.listing.title}`)}`}
                      className="text-sm text-navy/70 underline-offset-2 hover:underline"
                    >
                      {inquiry.email}
                    </a>
                    {inquiry.phone ? (
                      <a href={`tel:${inquiry.phone}`} className="text-sm text-navy/70 underline-offset-2 hover:underline">
                        {inquiry.phone}
                      </a>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-navy/70">
                    Re:{" "}
                    <Link href={`/admin/listings/${inquiry.listingId}`} className="font-medium text-forest underline-offset-2 hover:underline">
                      {inquiry.listing.title}
                    </Link>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs text-navy/70">
                    {inquiry.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {inquiry.createdAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <ReadButton id={inquiry.id} read={inquiry.read} />
                  <DeleteInquiryButton id={inquiry.id} name={inquiry.name} />
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-navy/80">{inquiry.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
