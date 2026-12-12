import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { DeletePartnerButton } from "@/components/admin/DeletePartnerButton";
import { getPartnerById, listPartnerCategorySuggestions, listProjectOptions } from "@/lib/partners";
import { updatePartner } from "../actions";

export const metadata: Metadata = { title: "Edit partner" };

export default async function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [partner, categorySuggestions, projectOptions] = await Promise.all([
    getPartnerById(id),
    listPartnerCategorySuggestions(),
    listProjectOptions(),
  ]);
  if (!partner) notFound();

  const action = updatePartner.bind(null, partner.id);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{partner.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy/70">
            <span>{partner.category}</span>
            <span aria-hidden="true">·</span>
            <span className={partner.published ? "font-medium text-forest" : "font-medium text-navy/70"}>
              {partner.published ? "Live" : "Draft"}
            </span>
            <span aria-hidden="true">·</span>
            <span>/{partner.slug}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {partner.published ? (
            <Link
              href={`/partners/${partner.slug}`}
              target="_blank"
              className="text-sm font-medium text-forest underline-offset-4 hover:underline"
            >
              View public page ↗
            </Link>
          ) : null}
          <Link href="/admin/partners" className="text-sm text-navy/70 underline-offset-4 hover:underline">
            All partners
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <PartnerForm
          action={action}
          initial={{
            id: partner.id,
            name: partner.name,
            slug: partner.slug,
            website: partner.website,
            category: partner.category,
            collaborationType: partner.collaborationType,
            description: partner.description,
            sortOrder: partner.sortOrder,
            featured: partner.featured,
            published: partner.published,
            logoUrl: partner.logoUrl,
            projectIds: partner.projects.map((p) => p.id),
          }}
          categorySuggestions={categorySuggestions}
          projectOptions={projectOptions}
          submitLabel="Save changes"
        />
      </div>

      <div className="mt-14 border border-red-800/25 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-900">Danger zone</h2>
        <p className="mt-2 text-sm text-navy/70">
          Deleting removes the partner from the public site. This cannot be undone.
        </p>
        <div className="mt-4">
          <DeletePartnerButton id={partner.id} />
        </div>
      </div>
    </div>
  );
}
