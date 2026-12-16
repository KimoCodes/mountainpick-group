// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { Prose, ProseBlock } from "@/components/ui/Prose";
// import { ClosingCta } from "@/components/sections/ClosingCta";

// export const metadata = pageMetadata({
//   title: "About Us",
//   description: "Who Tensorafrica is, why it is being established, and the vision behind the group.",
//   path: "/about",
// });

// export default function AboutPage() {
//   return (
//     <>
//       <PageHeader
//         title="About Tensorafrica"
//         lead="An independent holding group being established to create, own and develop businesses over the long term."
//       />
//       <Section>
//         <Prose>
//           <ProseBlock title="Who we are">
//             <p>
//               Tensorafrica is a privately owned holding group that is currently being established, with company
//               registration in progress. It is designed as a parent organisation rather than a single operating
//               business: its role is to originate, own and oversee enterprises across industries it considers
//               promising.
//             </p>
//           </ProseBlock>
//           <ProseBlock title="Why the group is being established">
//             <p>
//               Strong businesses are rarely accidents. They come from careful choices about opportunity, structure,
//               people and governance, made before and after launch. Tensorafrica is being established to bring
//               that discipline to enterprise creation, with ownership that is patient and accountable.
//             </p>
//           </ProseBlock>
//           <ProseBlock title="Vision">
//             <p>
//               To build a group of well-governed, enduring businesses that create lasting value, beginning in Rwanda
//               and extending across Africa and beyond.
//             </p>
//           </ProseBlock>
//           <ProseBlock title="Mission">
//             <p>
//               To identify opportunity, establish sound enterprises, and give them the structure, oversight and
//               support to grow responsibly.
//             </p>
//           </ProseBlock>
//           <ProseBlock title="Ownership philosophy">
//             <p>
//               Tensorafrica is privately owned and founder-controlled. That independence allows the group to
//               take a long view, to commit to decisions that pay off over years rather than quarters, and to hold
//               itself to its own standards of accountability.
//             </p>
//           </ProseBlock>
//           <ProseBlock title="Long-term ambition">
//             <p>
//               The group starts in Rwanda. Its ambition is to develop businesses across Africa and, in time, to
//               operate internationally. These are intentions, and the group will report progress only when there is
//               verified progress to report.
//             </p>
//           </ProseBlock>
//         </Prose>
//       </Section>
//       <ClosingCta />
//     </>
//   );
// }




// import Link from "next/link";
// import { pageMetadata } from "@/lib/seo";
// import { Reveal } from "./Reveal";

// export const metadata = pageMetadata({
//   title: "About Us",
//   description: "Tensorafrica is a platform for creating software, selling it and collaborating with developers.",
//   path: "/about",
// });

// const offers = [
//   { title: "Create", text: "Turn an idea into working software. Start a project with our team, or build your own product and publish it here.", link: "Start a project", href: "/start-a-project" },
//   { title: "Sell", text: "List the software you have built, set your price and reach buyers on the marketplace.", link: "Sell software", href: "/sell" },
//   { title: "Collaborate", text: "Find open projects, pick a role you fit and agree the terms before you build together.", link: "Open collaboration board", href: "/collaboration" },
// ];

// const story = [
//   { title: "Why we are building it", text: "Good software needs more than code. Makers need buyers, buyers need tools that fit, and projects need the right people. We are bringing all three into one place." },
//   { title: "How we work", text: "Tensorafrica is privately owned and founder-controlled, with company registration in progress. That lets us take a long view and build the platform carefully." },
//   { title: "Where we are going", text: "We start in Rwanda and aim to serve developers and buyers across Africa and, in time, beyond." },
// ];

// const colors = ["#3B5A49", "#A8874A", "#14212F"];

// export default function AboutPage() {
//   return (
//     <div className="bg-[#F0EEE9] text-[#14212F]">
//       <style>{`
//         @keyframes draw { from { stroke-dashoffset: 1 } }
//         @keyframes pop { from { opacity: 0 } }
//       `}</style>

//       <header className="bg-[#14212F] px-6 pb-20 pt-16 text-[#F0EEE9]">
//         <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
//           <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
//             Software grows when people build it together.
//           </h1>

//           {/* Branch graph: three paths leave one line and merge again */}
//           <svg viewBox="0 0 440 260" role="img" aria-label="Create, sell and collaborate branch out and merge into one platform" className="w-full">
//             {["M20 130 C90 130 90 40 160 40 H280 C350 40 350 130 420 130", "M20 130 H420", "M20 130 C90 130 90 220 160 220 H280 C350 220 350 130 420 130"].map((d, i) => (
//               <path key={d} d={d} pathLength={1} fill="none" stroke="#CBB886" strokeWidth="3" strokeDasharray="1"
//                 className="motion-safe:animate-[draw_1.6s_ease-in-out_both]" style={{ animationDelay: `${i * 0.25}s` }} />
//             ))}
//             {[["Create", 40], ["Sell", 130], ["Collaborate", 220]].map(([label, y], i) => (
//               <g key={label} className="motion-safe:animate-[pop_.5s_both]" style={{ animationDelay: `${1 + i * 0.25}s` }}>
//                 <circle cx="220" cy={y} r="10" fill="#14212F" stroke="#F0EEE9" strokeWidth="4" />
//                 <text x="220" y={Number(y) - 20} textAnchor="middle" fill="#F0EEE9" fontSize="16">{label}</text>
//               </g>
//             ))}
//             <circle cx="20" cy="130" r="9" fill="#CBB886" />
//             <circle cx="420" cy="130" r="14" fill="#CBB886" />
//           </svg>
//         </div>
//       </header>

//       <p className="mx-auto max-w-4xl px-6 py-20 text-2xl leading-relaxed md:text-3xl">
//         Tensorafrica is a platform where developers publish software, buyers find it, and teams form around new projects.
//       </p>

//       {/* The three offers, joined by one vertical branch line */}
//       <section className="mx-auto max-w-4xl px-6">
//         <ul className="border-l-4 border-[#14212F]/15">
//           {offers.map((item, i) => (
//             <li key={item.title} className="relative pb-16 pl-10">
//               <span aria-hidden className="absolute -left-[14px] top-1 h-6 w-6 rounded-full border-4 border-[#F0EEE9]" style={{ background: colors[i] }} />
//               <Reveal>
//                 <h2 className="text-4xl font-bold" style={{ color: colors[i] }}>{item.title}</h2>
//                 <p className="mt-3 max-w-xl text-lg leading-relaxed">{item.text}</p>
//                 <Link href={item.href} className="mt-4 inline-block font-semibold underline underline-offset-4">{item.link}</Link>
//               </Reveal>
//             </li>
//           ))}
//         </ul>
//       </section>

//       <section className="mx-auto max-w-5xl px-6 py-12">
//         {story.map((item) => (
//           <details key={item.title} className="group border-b border-[#14212F]/20 py-6">
//             <summary className="cursor-pointer text-2xl font-bold">{item.title}</summary>
//             <p className="mt-4 max-w-prose text-lg leading-relaxed">{item.text}</p>
//           </details>
//         ))}
//       </section>

//       <section className="mx-auto max-w-5xl px-6 pb-24">
//         <div className="flex flex-wrap items-center justify-between gap-6 rounded-tl-[4rem] bg-[#CBB886] p-10 md:p-14">
//           <h2 className="text-3xl font-bold">Ready to make your first move?</h2>
//           <div className="flex flex-wrap gap-4">
//             <Link href="/buy-sell" className="rounded-md bg-[#14212F] px-6 py-3 font-semibold text-white">Explore software</Link>
//             <Link href="/developers" className="rounded-md border-2 border-[#14212F] px-6 py-3 font-semibold">Join as a developer</Link>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }


import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "./Reveal";

export const metadata = pageMetadata({
  title: "About Us",
  description: "Tensorafrica is a platform for creating software, selling it and collaborating with developers.",
  path: "/about",
});

const offers = [
  { title: "Create", text: "Turn an idea into working software. Start a project with our team, or build your own product and publish it here.", link: "Start a project", href: "/start-a-project" },
  { title: "Sell", text: "List the software you have built, set your price and reach buyers on the marketplace.", link: "Sell software", href: "/sell" },
  { title: "Collaborate", text: "Find open projects, pick a role you fit and agree the terms before you build together.", link: "Open collaboration board", href: "/collaboration" },
];

const story = [
  { title: "Why we are building it", text: "Good software needs more than code. Makers need buyers, buyers need tools that fit, and projects need the right people. We are bringing all three into one place." },
  { title: "How we work", text: "Tensorafrica is privately owned and founder-controlled, with company registration in progress. That lets us take a long view and build the platform carefully." },
  { title: "Where we are going", text: "We start in Rwanda and aim to serve developers and buyers across Africa and, in time, beyond." },
];

const colors = ["#1F7BF2", "#4A63C8", "#0B2A7B"];

export default function AboutPage() {
  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <style>{`
        @keyframes draw { from { stroke-dashoffset: 1 } }
        @keyframes pop { from { opacity: 0 } }
      `}</style>

      <header className="bg-[#0B2A7B] px-6 pb-20 pt-16 text-[#F1F5FD]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Software grows when people build it together.
          </h1>

          {/* Branch graph: three paths leave one line and merge again */}
          <svg viewBox="0 0 440 260" role="img" aria-label="Create, sell and collaborate branch out and merge into one platform" className="w-full">
            {["M20 130 C90 130 90 40 160 40 H280 C350 40 350 130 420 130", "M20 130 H420", "M20 130 C90 130 90 220 160 220 H280 C350 220 350 130 420 130"].map((d, i) => (
              <path key={d} d={d} pathLength={1} fill="none" stroke="#6FAEFF" strokeWidth="3" strokeDasharray="1"
                className="motion-safe:animate-[draw_1.6s_ease-in-out_both]" style={{ animationDelay: `${i * 0.25}s` }} />
            ))}
            {[["Create", 40], ["Sell", 130], ["Collaborate", 220]].map(([label, y], i) => (
              <g key={label} className="motion-safe:animate-[pop_.5s_both]" style={{ animationDelay: `${1 + i * 0.25}s` }}>
                <circle cx="220" cy={y} r="10" fill="#0B2A7B" stroke="#F1F5FD" strokeWidth="4" />
                <text x="220" y={Number(y) - 20} textAnchor="middle" fill="#F1F5FD" fontSize="16">{label}</text>
              </g>
            ))}
            <circle cx="20" cy="130" r="9" fill="#6FAEFF" />
            <circle cx="420" cy="130" r="14" fill="#6FAEFF" />
          </svg>
        </div>
      </header>

      <p className="mx-auto max-w-4xl px-6 py-20 text-2xl leading-relaxed md:text-3xl">
        Tensorafrica is a platform where developers publish software, buyers find it, and teams form around new projects.
      </p>

      {/* The three offers, joined by one vertical branch line */}
      <section className="mx-auto max-w-4xl px-6">
        <ul className="border-l-4 border-[#0B2A7B]/15">
          {offers.map((item, i) => (
            <li key={item.title} className="relative pb-16 pl-10">
              <span aria-hidden className="absolute -left-[14px] top-1 h-6 w-6 rounded-full border-4 border-[#F1F5FD]" style={{ background: colors[i] }} />
              <Reveal>
                <h2 className="text-4xl font-bold" style={{ color: colors[i] }}>{item.title}</h2>
                <p className="mt-3 max-w-xl text-lg leading-relaxed">{item.text}</p>
                <Link href={item.href} className="mt-4 inline-block font-semibold underline underline-offset-4">{item.link}</Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        {story.map((item) => (
          <details key={item.title} className="group border-b border-[#0B2A7B]/20 py-6">
            <summary className="cursor-pointer text-2xl font-bold">{item.title}</summary>
            <p className="mt-4 max-w-prose text-lg leading-relaxed">{item.text}</p>
          </details>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[#E8F1FE] p-10 md:p-14">
          <h2 className="text-3xl font-bold">Ready to make your first move?</h2>
          <div className="flex flex-wrap gap-4">
            <Link href="/buy-sell" className="rounded-full bg-gradient-to-r from-[#0B2A7B] to-[#1F7BF2] px-6 py-3 font-semibold text-white">Explore software</Link>
            <Link href="/developers" className="rounded-full border-2 border-[#0B2A7B] px-6 py-3 font-semibold">Join as a developer</Link>
          </div>
        </div>
      </section>
    </div>
  );
}