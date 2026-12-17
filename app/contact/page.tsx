// import type { Metadata } from "next";
// import { pageMetadata } from "@/lib/seo";
// import { PageHeader } from "@/components/layout/PageHeader";
// import { Section } from "@/components/ui/Section";
// import { ContactForm } from "@/components/forms/ContactForm";
// import { enquiryCategories } from "@/lib/content";
// import { getPublishedProject } from "@/lib/projects";
// import { slugify } from "@/lib/project-validation";

// export const metadata: Metadata = pageMetadata({
//   title: "Contact",
//   description: "Contact Tensorafrica about partnerships, proposals, projects and institutional or media enquiries.",
//   path: "/contact",
// });

// export default async function ContactPage({
//   searchParams,
// }: {
//   searchParams: Promise<Record<string, string | string[] | undefined>>;
// }) {
//   // Optional project context: /contact?project=<slug>
//   const raw = (await searchParams).project;
//   const slug = (Array.isArray(raw) ? raw[0] : raw) ?? "";
//   const projectRef = slug && slugify(slug) === slug ? await getPublishedProject(slug) : null;

//   return (
//     <>
//       <PageHeader
//         title="Contact Tensorafrica"
//         lead="For partnership, proposal, project, institutional and media enquiries. Please tell us who you are and what you have in mind."
//       />
//       <Section>
//         <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
//           <ContactForm
//             projectRef={projectRef ? { slug: projectRef.slug, title: projectRef.title } : undefined}
//             defaultCategory={projectRef ? "Project enquiry" : undefined}
//             defaultSubject={projectRef ? `About: ${projectRef.title}` : undefined}
//           />
//           <aside className="lg:pt-2">
//             <h2 className="text-xl font-semibold">Enquiry categories</h2>
//             <ul className="mt-4 space-y-2 text-navy/80">
//               {enquiryCategories.map((c) => (
//                 <li key={c}>{c}</li>
//               ))}
//             </ul>
//             <h2 className="mt-10 text-xl font-semibold">Contact details</h2>
//             <p className="mt-4 leading-relaxed text-navy/80">
//               Tensorafrica does not currently publish a physical address or telephone number. Direct contact
//               details will be added once they are confirmed.
//             </p>
//           </aside>
//         </div>
//       </Section>
//     </>
//   );
// }



import type { Metadata } from "next";
import Link from "next/link";
import { Code2, Tag, Users } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/forms/ContactForm";
import { getPublishedProject } from "@/lib/projects";
import { slugify } from "@/lib/project-validation";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Contact Tensorafrica about software projects, sales, collaboration and partnerships.",
  path: "/contact",
});

const routes = [
  { icon: Code2, title: "Start a project", text: "Need software built?", href: "/start-a-project" },
  { icon: Tag, title: "Sell software", text: "Have something ready for buyers?", href: "/sell" },
  { icon: Users, title: "Collaborate", text: "Want to build with others?", href: "/collaboration" },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Optional project context: /contact?project=<slug>
  const raw = (await searchParams).project;
  const slug = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const projectRef = slug && slugify(slug) === slug ? await getPublishedProject(slug) : null;

  const pill = "inline-flex items-center gap-3 rounded-full border border-[#1F7BF2]/30 bg-white px-4 py-1.5 text-sm text-[#1F7BF2]";

  return (
    <div className="bg-[#F1F5FD] px-6 pb-20 text-[#0B2A7B]">
      <header className="relative mx-auto max-w-5xl py-12">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-2/3 [background-image:radial-gradient(#1F7BF2_1px,transparent_1px),radial-gradient(closest-side,rgba(111,174,255,.4),transparent)] [background-size:24px_24px,100%_100%] [mask-image:radial-gradient(closest-side,black,transparent)]" />
        <div className="relative">
          <nav aria-label="Breadcrumb" className={pill}>
            <Link href="/">Home</Link>
            <span aria-hidden>•</span>
            <span aria-current="page">Contact</span>
          </nav>
          <h1 className="mt-12 text-4xl font-bold tracking-tight md:text-5xl">Contact us</h1>
          <p className="mt-4 text-[#0B2A7B]/70">Questions, feedback or an idea for software? Write to us.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-14 md:grid-cols-[1fr_1.5fr]">
        <ul className="space-y-10">
          {routes.map(({ icon: Icon, title, text, href }) => (
            <li key={href}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1FE] text-[#1F7BF2]">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-bold">{title}</h2>
              <p className="mt-1 text-sm text-[#0B2A7B]/70">{text}</p>
              <Link href={href} className="mt-1 inline-block text-sm font-semibold text-[#1F7BF2] underline">Go there</Link>
            </li>
          ))}
        </ul>

        <section>
          <h2 className="text-2xl font-bold">Get in touch</h2>
          <p className="mb-6 mt-2 text-sm text-[#0B2A7B]/70">
            {projectRef ? `Asking about ${projectRef.title}.` : "Tell us who you are and what you have in mind."}
          </p>
          {/* Rounds the fields and button inside the existing form */}
          <div className="[&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-full [&_button[type=submit]]:bg-gradient-to-r [&_button[type=submit]]:from-[#0B2A7B] [&_button[type=submit]]:to-[#1F7BF2] [&_input:not([type=checkbox])]:rounded-lg [&_select]:rounded-lg [&_textarea]:rounded-lg">
            <ContactForm
              projectRef={projectRef ? { slug: projectRef.slug, title: projectRef.title } : undefined}
              defaultCategory={projectRef ? "Project enquiry" : undefined}
              defaultSubject={projectRef ? `About: ${projectRef.title}` : undefined}
            />
          </div>
        </section>
      </div>
    </div>
  );
}