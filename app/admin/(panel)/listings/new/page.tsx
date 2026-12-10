import type { Metadata } from "next";
import { ListingForm } from "@/components/admin/ListingForm";
import { createListing } from "../actions";
import { listListingCategorySuggestions } from "@/lib/listings";

export const metadata: Metadata = { title: "New listing" };

export default async function NewListingPage() {
  const categorySuggestions = await listListingCategorySuggestions();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">New listing</h1>
      <p className="mt-1 text-sm text-navy/70">Add a buy &amp; sell listing. It stays hidden until published.</p>
      <div className="mt-8">
        <ListingForm action={createListing} categorySuggestions={categorySuggestions} submitLabel="Create listing" />
      </div>
    </div>
  );
}
