// import type { Metadata } from "next";
// import Link from "next/link";
// import { Search } from "lucide-react";
// import { Container } from "@/components/layout/Container";
// import { searchAll } from "@/lib/search";
// import { pageMetadata } from "@/lib/seo";

// export const metadata: Metadata = pageMetadata({
//   title: "Search",
//   description: "Search Tensorafrica's projects, listings and partners.",
//   path: "/search",
// });

// const inputBase =
//   "block w-full border border-navy/30 bg-white px-4 py-3 text-base text-navy focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";

// function Group({
//   title,
//   results,
//   emptyHint,
// }: {
//   title: string;
//   results: { slug: string; title: string; summary: string; href: string }[];
//   emptyHint: string;
// }) {
//   if (results.length === 0) return null;
//   return (
//     <section className="mb-10">
//       <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">{title}</h2>
//       <ul className="mt-3 divide-y divide-navy/10 border border-navy/10 bg-white">
//         {results.map((r) => (
//           <li key={r.href}>
//             <Link href={r.href} className="block px-5 py-4 transition-colors hover:bg-ivory">
//               <p className="font-medium">{r.title}</p>
//               {r.summary ? <p className="mt-1 line-clamp-2 text-sm text-navy/70">{r.summary}</p> : null}
//             </Link>
//           </li>
//         ))}
//       </ul>
//       <p className="mt-2 text-xs text-navy/50">{emptyHint}</p>
//     </section>
//   );
// }

// export default async function SearchPage({
//   searchParams,
// }: {
//   searchParams: Promise<Record<string, string | string[] | undefined>>;
// }) {
//   const params = await searchParams;
//   const q = typeof params.q === "string" ? params.q : "";
//   const results = await searchAll(q);
//   const searched = results.query.trim().length >= 2;

//   return (
//     <section className="bg-ivory py-16 text-navy sm:py-20">
//       <Container className="max-w-3xl">
//         <h1 className="text-3xl font-semibold sm:text-4xl">Search</h1>
//         <p className="mt-2 text-navy/70">Find projects, listings and partners across the platform.</p>

//         {/* Plain GET form — works without JavaScript */}
//         <form action="/search" method="get" role="search" className="mt-8 flex gap-2">
//           <label htmlFor="q" className="sr-only">
//             Search query
//           </label>
//           <input
//             id="q"
//             name="q"
//             type="search"
//             defaultValue={q}
//             placeholder="Search…"
//             minLength={2}
//             maxLength={100}
//             autoFocus
//             className={inputBase}
//           />
//           <button
//             type="submit"
//             className="inline-flex min-h-[50px] items-center gap-2 bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//           >
//             <Search aria-hidden="true" className="h-4 w-4" />
//             Search
//           </button>
//         </form>

//         <div className="mt-10">
//           {!searched ? (
//             <p className="text-navy/60">Enter at least 2 characters to search.</p>
//           ) : results.total === 0 ? (
//             <p className="text-navy/60">
//               No results for “{results.query}”. Try different keywords, or browse{" "}
//               <Link href="/projects" className="font-medium text-forest hover:underline">
//                 projects
//               </Link>
//               ,{" "}
//               <Link href="/buy-sell" className="font-medium text-forest hover:underline">
//                 listings
//               </Link>{" "}
//               or{" "}
//               <Link href="/partners" className="font-medium text-forest hover:underline">
//                 partners
//               </Link>
//               .
//             </p>
//           ) : (
//             <>
//               <p className="mb-6 text-sm text-navy/70">
//                 {results.total} result{results.total === 1 ? "" : "s"} for “{results.query}”
//               </p>
//               <Group title="Projects" results={results.projects} emptyHint="" />
//               <Group title="Listings" results={results.listings} emptyHint="" />
//               <Group title="Partners" results={results.partners} emptyHint="" />
//             </>
//           )}
//         </div>
//       </Container>
//     </section>
//   );
// }




import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { searchAll } from "@/lib/search";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Search",
  description: "Search Tensorafrica's projects, listings and partners.",
  path: "/search",
});

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F7BF2]";

function Group({
  title,
  results,
}: {
  title: string;
  results: { slug: string; title: string; summary: string; href: string }[];
}) {
  if (results.length === 0) return null;
  return (
    <section className="mb-10">
      <h2 className="flex items-center gap-3 text-xl font-semibold text-slate-900">
        {title}
        <span className="rounded-full bg-[#E8F1FE] px-3 py-1 text-sm font-medium text-[#1F7BF2]">
          {results.length}
        </span>
      </h2>
      <ul className="mt-4 space-y-3">
        {results.map((r) => (
          <li key={r.href}>
            <Link
              href={r.href}
              className={`block rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-[0_1px_3px_rgba(11,42,123,0.06)] transition hover:border-[#1F7BF2] ${focus}`}
            >
              <p className="text-[18px] font-semibold text-[#0B2A7B]">{r.title}</p>
              {r.summary ? (
                <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-slate-600">{r.summary}</p>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const inlineLink = `font-medium text-[#1F7BF2] hover:underline ${focus}`;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const results = await searchAll(q);
  const searched = results.query.trim().length >= 2;

  return (
    <section className="bg-[#F1F5FD] py-16 text-[#0B2A7B] sm:py-24">
      <Container className="max-w-3xl">
        <h1 className="text-[40px] font-bold leading-tight">Search</h1>
        <p className="mt-3 text-xl leading-snug text-slate-500">
          Find projects, listings and partners across the platform.
        </p>

        {/* Plain GET form — works without JavaScript */}
        <form
          action="/search"
          method="get"
          role="search"
          className="mt-10 flex items-center rounded-full bg-white shadow-[0_1px_3px_rgba(11,42,123,0.08)] focus-within:ring-2 focus-within:ring-[#1F7BF2]/30"
        >
          <label htmlFor="q" className="sr-only">
            Search query
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search…"
            minLength={2}
            maxLength={100}
            autoFocus
            className="h-[60px] min-w-0 flex-1 rounded-full bg-transparent px-6 text-[18px] text-[#0B2A7B] outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className={`m-1.5 inline-flex h-[48px] shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-6 text-[16px] font-semibold text-white transition hover:opacity-95 ${focus}`}
          >
            <Search aria-hidden="true" className="h-4 w-4" />
            Search
          </button>
        </form>

        <div className="mt-12">
          {!searched ? (
            <p className="text-[17px] text-slate-500">Enter at least 2 characters to search.</p>
          ) : results.total === 0 ? (
            <div className="rounded-3xl bg-[#E9EDF6] px-6 py-10 text-center">
              <p className="text-[18px] text-[#0B2A7B]">No results for “{results.query}”.</p>
              <p className="mt-2 text-[16px] text-slate-600">
                Try different keywords, or browse{" "}
                <Link href="/projects" className={inlineLink}>
                  projects
                </Link>
                ,{" "}
                <Link href="/buy-sell" className={inlineLink}>
                  listings
                </Link>{" "}
                or{" "}
                <Link href="/partners" className={inlineLink}>
                  partners
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              <p className="mb-8 text-[16px] text-slate-600">
                {results.total} result{results.total === 1 ? "" : "s"} for “{results.query}”
              </p>
              <Group title="Projects" results={results.projects} />
              <Group title="Listings" results={results.listings} />
              <Group title="Partners" results={results.partners} />
            </>
          )}
        </div>
      </Container>
    </section>
  );
}