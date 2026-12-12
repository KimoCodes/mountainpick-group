import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { listAllPartners } from "@/lib/partners";
import { togglePartnerFlag } from "./actions";

export const metadata: Metadata = { title: "Partners" };

function FlagButton({ id, flag, active, label }: { id: string; flag: string; active: boolean; label: string }) {
  return (
    <form action={togglePartnerFlag} className="inline">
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

export default async function AdminPartnersPage() {
  const partners = await listAllPartners();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Partners</h1>
          <p className="mt-1 text-sm text-navy/70">
            {partners.length} {partners.length === 1 ? "partner" : "partners"} in total.
          </p>
        </div>
        <Link
          href="/admin/partners/new"
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          New partner
        </Link>
      </div>

      {partners.length === 0 ? (
        <div className="mt-8 border border-navy/10 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No partners yet.</p>
          <p className="mt-2 text-sm text-navy/70">Add the first partner to start building the showcase.</p>
          <Link
            href="/admin/partners/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory hover:bg-navy-700"
          >
            New partner
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/70">
                <th scope="col" className="px-4 py-3 font-semibold">Partner</th>
                <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                <th scope="col" className="px-4 py-3 font-semibold">Collaboration</th>
                <th scope="col" className="px-4 py-3 font-semibold">Flags</th>
                <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {partners.map((partner) => (
                <tr key={partner.id} className="border-b border-navy/10 last:border-b-0 hover:bg-ivory/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/partners/${partner.id}`} className="font-medium hover:text-forest">
                      {partner.name}
                    </Link>
                    <p className="text-xs text-navy/70">
                      /{partner.slug}
                      {partner._count.projects > 0 ? ` · ${partner._count.projects} joint project${partner._count.projects === 1 ? "" : "s"}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-navy/75">{partner.category}</td>
                  <td className="px-4 py-3 text-navy/75">{partner.collaborationType ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <FlagButton id={partner.id} flag="published" active={partner.published} label="Live" />
                      <FlagButton id={partner.id} flag="featured" active={partner.featured} label="Featured" />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-navy/70">
                    {partner.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {partner.published ? (
                        <Link href={`/partners/${partner.slug}`} target="_blank" className="text-xs text-navy/70 hover:text-forest">
                          View ↗
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/partners/${partner.id}`}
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
