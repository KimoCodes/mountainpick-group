import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/admin-auth";
import { listInquiriesForUser } from "@/lib/inquiries";
import { INQUIRY_STATUS_LABELS } from "@/lib/inquiry-workflow";

export const metadata: Metadata = { title: "My inquiries" };

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function MyInquiriesPage() {
  const session = await requireUser();
  const inquiries = await listInquiriesForUser(session.user.id);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">My inquiries</h1>
          <p className="mt-2 max-w-2xl text-navy/70">
            Purchase, investment and general inquiries you have sent — with their status and tracking codes.
          </p>
        </div>
        <Link
          href="/buy-sell"
          className="inline-flex min-h-12 items-center justify-center border border-navy/25 px-6 text-[0.95rem] font-medium text-navy transition-colors hover:border-forest hover:text-forest"
        >
          Browse the marketplace
        </Link>
      </div>

      {inquiries.length === 0 ? (
        <div className="border border-navy/10 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No inquiries yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-navy/70">
            When you ask about a listing or send a general inquiry while signed in, it shows up here with its
            status and tracking code.
          </p>
          <Link
            href="/buy-sell"
            className="mt-6 inline-flex min-h-12 items-center justify-center bg-navy px-7 text-[0.95rem] font-medium text-ivory transition-colors hover:bg-navy-700"
          >
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {inquiries.map((item) => (
            <li key={`${item.type}-${item.id}`} className="border border-navy/10 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full border border-navy/20 bg-ivory px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-navy/70">
                      {item.type === "listing" ? "Listing inquiry" : "General inquiry"}
                    </span>
                    <span className="font-mono text-xs tracking-widest text-navy/60">{item.reference}</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold">{item.subject}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-navy/70">{item.message}</p>
                  <p className="mt-2 text-sm text-navy/60">Sent {dateFormat.format(item.createdAt)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${item.status === "CLOSED" ? "border border-navy/15 bg-ivory-200 text-navy/70" : item.status === "NEW" ? "bg-gold text-navy" : "border border-forest/40 bg-forest/10 text-forest"}`}
                  >
                    {INQUIRY_STATUS_LABELS[item.status]}
                  </span>
                  {item.href ? (
                    <Link href={item.href} className="text-sm font-medium text-forest underline-offset-4 hover:underline">
                      View listing →
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
