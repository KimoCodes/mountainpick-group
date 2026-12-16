// import type { Metadata } from "next";
// import Link from "next/link";
// import { Search } from "lucide-react";
// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { PartnerCard } from "@/components/partners/PartnerCard";
// import { getPartnerFacets, listPublishedPartners } from "@/lib/partners";
// import { hasActivePartnerFilters, parsePartnerFilters } from "@/lib/partner-validation";

// export const metadata: Metadata = pageMetadata({
//   title: "Partners",
//   description:
//     "Companies, organisations and institutions partnering and collaborating with Tensorafrica — profiles, partnership categories and joint projects.",
//   path: "/partners",
// });

// const inputBase =
//   "mt-1.5 block w-full border border-navy/30 bg-white px-4 py-2.5 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

// export default async function PartnersPage({
//   searchParams,
// }: {
//   searchParams: Promise<Record<string, string | string[] | undefined>>;
// }) {
//   const filters = parsePartnerFilters(await searchParams);
//   const [partners, facets] = await Promise.all([listPublishedPartners(filters), getPartnerFacets()]);
//   const filtering = hasActivePartnerFilters(filters);

//   return (
//     <>
//       <PageHeader
//         title="Partners"
//         lead="Companies, organisations and institutions we partner and collaborate with — and the joint projects we have worked on together."
//       />
//       <Section>
//         {/* Filters — plain GET form, works without JavaScript */}
//         <form
//           method="get"
//           action="/partners"
//           className="mb-10 border border-navy/10 bg-white p-5 sm:p-6"
//           aria-label="Filter partners"
//         >
//           <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr_auto] md:items-end">
//             <div>
//               <label htmlFor="q" className="text-sm font-medium text-navy">
//                 Search
//               </label>
//               <div className="relative">
//                 <input
//                   id="q"
//                   name="q"
//                   type="search"
//                   defaultValue={filters.q}
//                   maxLength={100}
//                   placeholder="Name, category or collaboration type"
//                   className={`${inputBase} pr-10`}
//                 />
//                 <Search
//                   aria-hidden="true"
//                   className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/70"
//                 />
//               </div>
//             </div>
//             <div>
//               <label htmlFor="category" className="text-sm font-medium text-navy">
//                 Category
//               </label>
//               <select id="category" name="category" defaultValue={filters.category ?? ""} className={inputBase}>
//                 <option value="">All categories</option>
//                 {facets.categories.map((c) => (
//                   <option key={c} value={c}>
//                     {c}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="flex h-full flex-col justify-end">
//               <button
//                 type="submit"
//                 className="inline-flex min-h-[46px] items-center justify-center bg-navy px-7 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//               >
//                 Apply filters
//               </button>
//             </div>
//           </div>
//           <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
//             <label className="flex cursor-pointer items-center gap-2 text-sm text-navy/80">
//               <input
//                 type="checkbox"
//                 name="featured"
//                 value="1"
//                 defaultChecked={filters.featured}
//                 className="h-4 w-4 border-navy/30"
//               />
//               Featured partners only
//             </label>
//             {filtering ? (
//               <Link href="/partners" className="text-sm font-medium text-forest underline underline-offset-4">
//                 Clear filters
//               </Link>
//             ) : null}
//           </div>
//         </form>

//         <p className="mb-6 text-sm text-navy/70" aria-live="polite">
//           {partners.length} {partners.length === 1 ? "partner" : "partners"}
//           {facets.total > partners.length ? ` of ${facets.total}` : ""} shown.
//         </p>

//         {partners.length === 0 ? (
//           <div className="border border-navy/10 bg-white px-6 py-14 text-center">
//             <p className="text-lg font-medium text-navy">No partners match your filters.</p>
//             <p className="mt-2 text-navy/70">Try a different search term or category.</p>
//             <Link
//               href="/partners"
//               className="mt-6 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//             >
//               Show all partners
//             </Link>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
//             {partners.map((partner) => (
//               <PartnerCard key={partner.id} partner={partner} />
//             ))}
//           </div>
//         )}
//       </Section>
//     </>
//   );
// }



import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PartnerCard } from "@/components/partners/PartnerCard";
import { getPartnerFacets, listPublishedPartners } from "@/lib/partners";
import { hasActivePartnerFilters, parsePartnerFilters } from "@/lib/partner-validation";

export const metadata: Metadata = pageMetadata({
  title: "Partners",
  description: "Organisations partnering with Tensorafrica on software creation, sales and developer collaboration.",
  path: "/partners",
});

export default async function PartnersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parsePartnerFilters(await searchParams);
  const [partners, facets] = await Promise.all([listPublishedPartners(filters), getPartnerFacets()]);
  const filtering = hasActivePartnerFilters(filters);

  const field = "mt-2 w-full rounded-lg border border-[#14212F]/20 bg-white px-3 py-2";

  return (
    <div className="min-h-screen bg-[#F0EEE9] text-[#14212F]">
      <header className="bg-white px-6 py-16 text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Our partners</h1>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#14212F]/70">
          Meet the organisations that work with us on creating, selling and collaborating on software.
        </p>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-14 md:grid-cols-[15rem_1fr]">
        {/* Filters on the left. Plain GET form: works without JavaScript */}
        <form action="/partners" aria-label="Filter partners" className="space-y-6 self-start text-sm md:sticky md:top-8">
          <label className="block font-semibold">
            Search
            <input name="q" type="search" maxLength={100} defaultValue={filters.q} className={field} />
          </label>
          <label className="block font-semibold">
            Category
            <select name="category" defaultValue={filters.category ?? ""} className={field}>
              <option value="">All categories</option>
              {facets.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" value="1" defaultChecked={filters.featured} />
            Featured only
          </label>
          <button type="submit" className="w-full rounded-lg bg-[#14212F] py-2.5 font-semibold text-white">Apply</button>
          {filtering ? <Link href="/partners" className="block text-center underline">Clear</Link> : null}
        </form>

        <section>
          <h2 className="sr-only">Partner list</h2>
          <p className="mb-6 text-sm text-[#14212F]/60">Showing {partners.length} of {facets.total} partners</p>
          {partners.length === 0 ? (
            <p className="rounded-xl bg-white p-10 text-center">No partners found. Try another search or clear the filters.</p>
          ) : (
            <div className="space-y-8 [&>*]:overflow-hidden [&>*]:rounded-2xl">
              {partners.map((partner) => (
                <PartnerCard key={partner.id} partner={partner} />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="bg-[#14212F] px-6 py-14 text-center text-white">
        <h2 className="text-2xl font-bold">Become a partner</h2>
        <Link href="/contact" className="mt-6 inline-block rounded-full bg-[#CBB886] px-7 py-3 font-semibold text-[#14212F]">Contact us</Link>
      </section>
    </div>
  );
}