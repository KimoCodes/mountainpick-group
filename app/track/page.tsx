import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { TrackInquiryForm } from "@/components/forms/TrackInquiryForm";

export const metadata: Metadata = pageMetadata({
  title: "Track your inquiry",
  description:
    "Look up the status of an inquiry you sent to Mountainpick Africa using the tracking code from your confirmation email.",
  path: "/track",
});

export default function TrackPage() {
  return (
    <>
      <PageHeader
        title="Track your inquiry"
        lead="Enter the tracking code from your confirmation email (MP-XXXXXXXX) together with the email address you used."
      />
      <Section>
        <div className="max-w-xl">
          <TrackInquiryForm />
          <p className="mt-8 text-sm text-navy/70">
            Lost your code?{" "}
            <Link href="/contact" className="font-medium text-forest underline-offset-4 hover:underline">
              Contact us
            </Link>{" "}
            with the email address you inquired from and we will look it up.
          </p>
        </div>
      </Section>
    </>
  );
}
