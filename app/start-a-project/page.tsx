import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ServiceRequestForm } from "@/components/forms/ServiceRequestForm";
import { submitServiceRequest } from "@/app/start-a-project/actions";
import { SERVICE_REQUEST_CATEGORIES } from "@/lib/service-request-validation";

export const metadata: Metadata = pageMetadata({
  title: "Start a Project",
  description:
    "Tell Tensorafrica what you want built — custom software for companies, organisations and individuals. Submit a project request and track it with a code.",
  path: "/start-a-project",
});

const STEPS = [
  { title: "1. Tell us what you need", body: "Describe the work, your budget range and timeline. A tracking code is issued immediately." },
  { title: "2. We review and respond", body: "Our team reviews the request and sends a proposal with scope, price and terms." },
  { title: "3. Accept to begin", body: "Approve the proposal from your dashboard and the engagement starts, with milestones you can follow." },
] as const;

export default function StartProjectPage() {
  return (
    <>
      <PageHeader
        title="Start a Project"
        lead="Companies, organisations and individuals hire Tensorafrica to build software for them. Tell us what you need and we will come back with a proposal."
      />
      <Section>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <ServiceRequestForm action={submitServiceRequest} mode="public" submitLabel="Submit project request" />
          <aside className="lg:pt-2">
            <h2 className="text-xl font-semibold">How it works</h2>
            <ol className="mt-4 space-y-5">
              {STEPS.map((s) => (
                <li key={s.title} className="border-l-2 border-gold pl-4">
                  <p className="font-medium">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-navy/75">{s.body}</p>
                </li>
              ))}
            </ol>

            <h2 className="mt-10 text-xl font-semibold">What we build</h2>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-navy/80 sm:grid-cols-2 lg:grid-cols-1">
              {SERVICE_REQUEST_CATEGORIES.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>

            <div className="mt-10 border border-navy/10 bg-white p-5">
              <p className="font-medium">Already working with us?</p>
              <p className="mt-2 text-sm leading-relaxed text-navy/75">
                Signed-in users can submit and track requests from the dashboard, and follow milestones,
                invoices and messages in one place.
              </p>
              <p className="mt-3 text-sm">
                <Link href="/dashboard/requests" className="font-medium text-forest underline-offset-4 hover:underline">
                  Go to service requests →
                </Link>
              </p>
            </div>

            <p className="mt-8 text-sm text-navy/70">
              Prefer to talk first? <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">Contact us</Link> or
              browse our <Link href="/projects" className="font-medium text-forest underline-offset-4 hover:underline">past projects</Link>.
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}
