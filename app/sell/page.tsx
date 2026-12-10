import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { SellerSubmissionForm } from "@/components/forms/SellerSubmissionForm";

export const metadata: Metadata = pageMetadata({
  title: "Sell your project",
  description:
    "Submit a project, business or item you want Mountainpick Group to help market or sell. Support with documents, review by our team and a tracking code.",
  path: "/sell",
});

const STEPS = [
  {
    title: "1. Submit",
    body: "Tell us about the project or item — description, category, price expectation — and attach supporting documents if you have them.",
  },
  {
    title: "2. We review",
    body: "Our team reviews every submission. You get a tracking code to follow the status at any time.",
  },
  {
    title: "3. We market it",
    body: "Approved projects are prepared as listings on the marketplace, where buyers and investors already browse.",
  },
];

export default function SellPage() {
  return (
    <>
      <PageHeader
        title="Sell your project with Mountainpick"
        lead="Own a project, business or item you want to market or sell? Submit it here. Our team reviews every submission and takes approved projects to our network of buyers and investors."
      />
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <SellerSubmissionForm />
          <aside className="lg:pt-2">
            <h2 className="text-xl font-semibold">How it works</h2>
            <ol className="mt-4 space-y-5">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <p className="font-medium text-navy">{step.title}</p>
                  <p className="mt-1 leading-relaxed text-navy/80">{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10 border border-navy/15 bg-ivory p-5">
              <h2 className="text-lg font-semibold">Already submitted?</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy/80">
                Use your tracking code (MP-XXXXXXXX) and the email address you submitted with to check the review status.
              </p>
              <Link
                href="/sell/status"
                className="mt-4 inline-flex min-h-11 items-center justify-center bg-navy px-6 text-sm font-medium text-ivory transition-colors hover:bg-navy-700"
              >
                Check submission status
              </Link>
            </div>

            <p className="mt-8 text-sm leading-relaxed text-navy/70">
              Questions first? <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">Contact us</Link> or
              browse the current <Link href="/buy-sell" className="font-medium text-forest underline-offset-4 hover:underline">buy &amp; sell listings</Link>.
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
