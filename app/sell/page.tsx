// import type { Metadata } from "next";
// import Link from "next/link";
// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { SellerSubmissionForm } from "@/components/forms/SellerSubmissionForm";
// import { getSession } from "@/lib/admin-auth";
// import { COMMISSION_TERMS, MARKETPLACE_COMMISSION_PERCENT } from "@/lib/commission";

// export const metadata: Metadata = pageMetadata({
//   title: "Submit for sale",
//   description:
//     "Submit a business, project, software or program for review by Tensorafrica, with supporting documents and a tracking code.",
//   path: "/sell",
// });

// const STEPS = [
//   {
//     title: "1. Submit",
//     body: "Tell us about the business, project, software or program, confirm you own it or are authorised to sell it, and attach supporting documents if available.",
//   },
//   {
//     title: "2. We review",
//     body: "Our team reviews every submission. You get a tracking code to follow the status at any time.",
//   },
//   {
//     title: "3. We market it",
//     body: `Approved submissions are prepared as listings on the marketplace, where buyers and investors already browse. A fixed ${MARKETPLACE_COMMISSION_PERCENT}% commission applies only when a sale completes.`,
//   },
// ];

// export default async function SellPage() {
//   const session = await getSession();

//   return (
//     <>
//       <PageHeader
//         title="Sell through Tensorafrica"
//         lead="Submit a business, project, software or program for review. Our team takes approved submissions to our network of buyers and investors."
//       />
//       <Section>
//         <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
//           <SellerSubmissionForm
//             initial={session ? { name: session.user.name, email: session.user.email } : undefined}
//           />
//           <aside className="lg:pt-2">
//             <h2 className="text-xl font-semibold">How it works</h2>
//             <ol className="mt-4 space-y-5">
//               {STEPS.map((step) => (
//                 <li key={step.title}>
//                   <p className="font-medium text-navy">{step.title}</p>
//                   <p className="mt-1 leading-relaxed text-navy/80">{step.body}</p>
//                 </li>
//               ))}
//             </ol>

//             <div className="mt-10 border border-navy/15 bg-ivory p-5">
//               <h2 className="text-lg font-semibold">Commission</h2>
//               <p className="mt-2 text-sm leading-relaxed text-navy/80">{COMMISSION_TERMS}</p>
//             </div>

//             <div className="mt-8 border border-navy/15 bg-ivory p-5">
//               <h2 className="text-lg font-semibold">Already submitted?</h2>
//               <p className="mt-2 text-sm leading-relaxed text-navy/80">
//                 Use your tracking code (MP-XXXXXXXX) and the email address you submitted with to check the review status.
//               </p>
//               <Link
//                 href="/sell/status"
//                 className="mt-4 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
//               >
//                 Check submission status
//               </Link>
//             </div>

//             <p className="mt-8 text-sm leading-relaxed text-navy/70">
//               Questions first? <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">Contact us</Link> or
//               browse the current <Link href="/buy-sell" className="font-medium text-forest underline-offset-4 hover:underline">buy &amp; sell listings</Link>.
//             </p>
//           </aside>
//         </div>
//       </Section>
//     </>
//   );
// }



import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { SellerSubmissionForm } from "@/components/forms/SellerSubmissionForm";
import { getSession } from "@/lib/admin-auth";
import { COMMISSION_TERMS, MARKETPLACE_COMMISSION_PERCENT } from "@/lib/commission";

export const metadata: Metadata = pageMetadata({
  title: "Sell your software",
  description: "Submit your software for review, get a tracking code and reach buyers on Tensorafrica.",
  path: "/sell",
});

const STEPS = [
  { title: "Submit", body: "Describe your software, confirm you may sell it and attach any documents." },
  { title: "We review", body: "Our team checks it. A tracking code lets you follow the status." },
  { title: "We list it", body: `Approved software goes on the marketplace. A ${MARKETPLACE_COMMISSION_PERCENT}% commission applies only when a sale completes.` },
];

export default async function SellPage() {
  const session = await getSession();

  return (
    <div className="bg-[#F1F5FD] text-[#0B2A7B]">
      <header className="bg-[#0B2A7B] px-6 pb-24 pt-14 text-center text-white">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Sell your software</h1>
        <p className="mx-auto mt-4 max-w-lg text-white/75">You built it. Let buyers find it.</p>
        <a href="#submit" className="mt-6 inline-block rounded-full bg-[#6FAEFF] px-7 py-3 text-sm font-semibold text-[#0B2A7B]">Start your submission</a>
      </header>

      <ol className="mx-auto -mt-12 grid max-w-4xl gap-px overflow-hidden rounded-2xl bg-[#0B2A7B]/10 shadow-lg md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="bg-white p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1F7BF2] text-sm font-bold text-white">{i + 1}</span>
            <h2 className="mt-4 font-bold">{step.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#0B2A7B]/70">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mx-auto max-w-2xl px-4 py-14">
        <section id="submit" className="scroll-mt-8 rounded-2xl bg-white p-6 shadow-sm md:p-10">
          <SellerSubmissionForm initial={session ? { name: session.user.name, email: session.user.email } : undefined} />
        </section>

        <div className="mt-8 divide-y divide-[#0B2A7B]/15 border-y border-[#0B2A7B]/15">
          <details className="py-4">
            <summary className="cursor-pointer font-bold">Commission terms</summary>
            <p className="mt-3 text-sm leading-relaxed">{COMMISSION_TERMS}</p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer font-bold">Already submitted?</summary>
            <p className="mt-3 text-sm leading-relaxed">Use your tracking code (MP-XXXXXXXX) and email address to check the review status.</p>
            <Link href="/sell/status" className="mt-3 inline-block text-sm font-semibold text-[#1F7BF2] underline">Check submission status</Link>
          </details>
        </div>

        <p className="mt-6 text-center text-sm">
          <Link href="/contact" className="underline">Contact us</Link> or <Link href="/buy-sell" className="underline">browse the listings</Link>.
        </p>
      </div>
    </div>
  );
}