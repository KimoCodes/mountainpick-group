import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { TrackSubmissionForm } from "@/components/forms/TrackSubmissionForm";

export const metadata: Metadata = pageMetadata({
  title: "Check submission status",
  description: "Look up the review status of a business, project, software or program you submitted to Mountainpick Africa.",
  path: "/sell/status",
});

export default function SellStatusPage() {
  return (
    <>
      <PageHeader
        title="Check your submission"
        lead="Enter the tracking code you received when you submitted (MP-XXXXXXXX) together with the email address you used."
      />
      <Section>
        <div className="max-w-xl">
          <TrackSubmissionForm />
          <p className="mt-8 text-sm text-navy/70">
            Lost your code?{" "}
            <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">
              Contact us
            </Link>{" "}
            with the email address you submitted from and we will look it up.
          </p>
        </div>
      </Section>
    </>
  );
}
