// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { ClosingCta } from "@/components/sections/ClosingCta";
// import { approachSteps } from "@/lib/content";

// export const metadata = pageMetadata({
//   title: "Our Approach",
//   description: "The enterprise development approach Tensorafrica intends to follow, from opportunity to growth.",
//   path: "/approach",
// });

// export default function ApproachPage() {
//   return (
//     <>
//       <PageHeader
//         title="Our Approach"
//         lead="How Tensorafrica intends to turn opportunities into well-run, well-governed enterprises."
//       />
//       <Section>
//         <p className="mb-12 max-w-2xl leading-relaxed text-navy/75">
//           This is the approach the group intends to follow. It describes how future enterprises are to be developed,
//           not a record of completed work.
//         </p>
//         <ol className="max-w-3xl">
//           {approachSteps.map((s, i) => (
//             <li key={s.title} className="grid grid-cols-1 grid-cols-[3rem_1fr] gap-4 border-t border-navy/15 py-8 sm:grid-cols-[4.5rem_1fr]">
//               <span aria-hidden="true" className="font-heading text-2xl font-semibold text-gold-600 sm:text-3xl">
//                 {i + 1}
//               </span>
//               <div>
//                 <h2 className="text-xl font-semibold sm:text-2xl">{s.title}</h2>
//                 <p className="mt-2 leading-relaxed text-navy/80">{s.text}</p>
//               </div>
//             </li>
//           ))}
//         </ol>
//       </Section>
//       <ClosingCta />
//     </>
//   );
// }



import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Approach",
  description: "How Tensorafrica intends to take software from idea to sale and growth.",
  path: "/approach",
});

const steps = [
  { title: "Understand", text: "Learn the problem and who the software is for.", offset: "lg:mt-48" },
  { title: "Plan", text: "Agree on scope, roles, ownership and terms.", offset: "lg:mt-32" },
  { title: "Build", text: "Develop in small stages and test each one.", offset: "lg:mt-16" },
  { title: "Launch and grow", text: "List or deliver the software, then improve it with feedback.", offset: "" },
];

export default function ApproachPage() {
  return (
    <div className="bg-[#F1F5FD] px-6 py-16 text-[#0B2A7B]">
      <style>{`@keyframes climb { from { opacity: 0; transform: translateY(40px) } }`}</style>
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold tracking-tight">From idea to working software</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-slate-600">
          This is the approach we intend to follow. It describes how we plan to work, not a record of completed projects.
        </p>

        {/* Each card sits one step higher than the one before on wide screens */}
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#1F7BF2] motion-safe:animate-[climb_.7s_ease-out_both] ${s.offset}`}
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] font-bold text-white">
                {i + 1}
              </span>
              <h2 className="mt-5 text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#E8F1FE] p-8">
          <p className="text-xl font-bold">Ready for step one?</p>
          <Link href="/start-a-project" className="rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-7 py-3 text-sm font-semibold text-white">
            Start a project
          </Link>
        </div>
      </div>
    </div>
  );
}