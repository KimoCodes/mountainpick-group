import type { Metadata } from "next";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { listPartnerCategorySuggestions, listProjectOptions } from "@/lib/partners";
import { createPartner } from "../actions";

export const metadata: Metadata = { title: "New partner" };

export default async function NewPartnerPage() {
  const [categorySuggestions, projectOptions] = await Promise.all([
    listPartnerCategorySuggestions(),
    listProjectOptions(),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">New partner</h1>
      <p className="mt-1 text-sm text-navy/70">Add a partner to the public showcase. It stays hidden until published.</p>
      <div className="mt-8">
        <PartnerForm
          action={createPartner}
          categorySuggestions={categorySuggestions}
          projectOptions={projectOptions}
          submitLabel="Create partner"
        />
      </div>
    </div>
  );
}
