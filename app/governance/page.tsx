// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { ClosingCta } from "@/components/sections/ClosingCta";
// import { governancePrinciples } from "@/lib/content";

// export const metadata = pageMetadata({
//   title: "Governance",
//   description: "The governance philosophy Tensorafrica intends to apply to the group and its future enterprises.",
//   path: "/governance",
// });

// export default function GovernancePage() {
//   return (
//     <>
//       <PageHeader
//         title="Governance"
//         lead="Good governance is treated as a foundation of the group, not an afterthought."
//       />
//       <Section>
//         <p className="mb-12 max-w-2xl leading-relaxed text-navy/75">
//           The principles below describe the governance philosophy Tensorafrica intends to apply. Specific
//           structures, including any board or committees, will be published once they are formally established and
//           confirmed.
//         </p>
//         <dl className="grid grid-cols-1 gap-x-14 gap-y-10 md:grid-cols-2">
//           {governancePrinciples.map((g) => (
//             <div key={g.title} className="border-t border-navy/20 pt-5">
//               <dt className="font-heading text-xl font-semibold">{g.title}</dt>
//               <dd className="mt-2 max-w-md leading-relaxed text-navy/80">{g.text}</dd>
//             </div>
//           ))}
//         </dl>
//       </Section>
//       <ClosingCta />
//     </>
//   );
// }




// import { pageMetadata } from "@/lib/seo";

// export const metadata = pageMetadata({
//   title: "Platform Rules",
//   description: "The principles Tensorafrica intends to apply to software sales and developer collaboration.",
//   path: "/governance",
// });

// const rules = [
//   { id: "ownership", title: "Clear ownership", text: "Everyone should know who owns the code before work or a sale begins.", means: "Agree ownership and licence terms in writing." },
//   { id: "listings", title: "Honest listings", text: "A listing should describe what the software really does.", means: "State features, requirements and known limits." },
//   { id: "terms", title: "Terms before work", text: "Collaborators should agree on roles and rewards before they build.", means: "Settle roles, deadlines and payment or shares first." },
//   { id: "security", title: "Security and privacy", text: "Software shared here should treat users and their data with care.", means: "Never publish passwords, keys or personal data." },
//   { id: "disputes", title: "Fair handling of problems", text: "Both sides should be heard when something goes wrong.", means: "Keep a record of agreements and messages." },
// ];

// export default function GovernancePage() {
//   return (
//     <div className="bg-white text-[#14212F]">
//       <style>{`html { scroll-behavior: smooth } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } }`}</style>

//       <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[16rem_1fr]">
//         <aside className="self-start md:sticky md:top-8">
//           <h1 className="text-4xl font-bold tracking-tight">Platform rules</h1>
//           <nav aria-label="Rules" className="mt-8">
//             {rules.map((r) => (
//               <a key={r.id} href={`#${r.id}`} className="block border-l-4 border-[#14212F]/10 py-2 pl-4 transition hover:border-[#A8874A] hover:bg-[#F0EEE9]">
//                 {r.title}
//               </a>
//             ))}
//           </nav>
//         </aside>

//         <div>
//           <p className="rounded-xl bg-[#F0EEE9] p-6 text-lg leading-relaxed">
//             These are the principles Tensorafrica intends to apply to building, selling and collaborating on software.
//             Formal policies will be published once they are confirmed.
//           </p>
//           {rules.map((r) => (
//             <section key={r.id} id={r.id} className="scroll-mt-8 rounded-xl px-6 py-14 transition-colors duration-500 target:bg-[#CBB886]/25">
//               <h2 className="text-3xl font-bold">{r.title}</h2>
//               <p className="mt-4 max-w-prose text-xl leading-relaxed">{r.text}</p>
//               <p className="mt-6 max-w-prose border-l-4 border-[#3B5A49] pl-5">
//                 <strong className="block text-[#3B5A49]">In practice</strong>
//                 {r.means}
//               </p>
//             </section>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Platform Rules",
  description: "The principles Tensorafrica intends to apply to software sales and developer collaboration.",
  path: "/governance",
});

const rules = [
  { id: "ownership", title: "Clear ownership", text: "Everyone should know who owns the code before work or a sale begins.", means: "Agree ownership and licence terms in writing." },
  { id: "listings", title: "Honest listings", text: "A listing should describe what the software really does.", means: "State features, requirements and known limits." },
  { id: "terms", title: "Terms before work", text: "Collaborators should agree on roles and rewards before they build.", means: "Settle roles, deadlines and payment or shares first." },
  { id: "security", title: "Security and privacy", text: "Software shared here should treat users and their data with care.", means: "Never publish passwords, keys or personal data." },
  { id: "disputes", title: "Fair handling of problems", text: "Both sides should be heard when something goes wrong.", means: "Keep a record of agreements and messages." },
];

const tones = ["bg-[#14212F] text-[#F0EEE9]", "bg-[#CBB886] text-[#14212F]", "bg-[#3B5A49] text-white"];

export default function GovernancePage() {
  return (
    <div className="bg-[#F0EEE9] px-4 pb-16 text-[#14212F]">
      <header className="mx-auto max-w-3xl py-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">How we play fair</h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed">
          These are the principles Tensorafrica intends to apply to building, selling and collaborating on software.
          Formal policies will be published once they are confirmed.
        </p>
      </header>

      {/* Each sheet sticks slightly lower than the last, so they stack while scrolling */}
      <div className="mx-auto max-w-3xl">
        {rules.map((r, i) => (
          <section
            key={r.id}
            id={r.id}
            className={`sticky mb-10 flex flex-col gap-5 rounded-2xl p-6 shadow-xl md:p-8 ${tones[i % tones.length]}`}
            style={{ top: `${2 + i * 1.5}rem` }}
          >
            <h2 className="text-2xl font-bold md:text-3xl">{r.title}</h2>
            <div className="grid gap-4 border-t border-current/30 pt-5 md:grid-cols-2">
              <p className="leading-relaxed">{r.text}</p>
              <p className="leading-relaxed">
                <strong className="block">In practice</strong>
                {r.means}
              </p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}