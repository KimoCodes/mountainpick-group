import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "@/components/forms/ContactForm";
import { enquiryCategories } from "@/lib/content";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Contact Mountainpick Group about partnerships, proposals and institutional or media enquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact Mountainpick Group"
        lead="For partnership, proposal, institutional and media enquiries. Please tell us who you are and what you have in mind."
      />
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <ContactForm />
          <aside className="lg:pt-2">
            <h2 className="text-xl font-semibold">Enquiry categories</h2>
            <ul className="mt-4 space-y-2 text-navy/80">
              {enquiryCategories.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <h2 className="mt-10 text-xl font-semibold">Contact details</h2>
            <p className="mt-4 leading-relaxed text-navy/80">
              Mountainpick Group does not currently publish a physical address or telephone number. Direct contact
              details will be added once they are confirmed.
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
