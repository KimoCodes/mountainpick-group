import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { normalizeReference } from "@/lib/seller-validation";

export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: false },
};

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const reference = normalizeReference(ref ?? "");

  return (
    <Section>
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Thank you for your enquiry</h1>
        <p className="mt-6 text-lg leading-relaxed text-navy/80">
          Your message has been received by Mountainpick Africa and will be reviewed. Where a reply is appropriate,
          it will be sent to the email address you provided.
        </p>
        {reference ? (
          <div className="mt-8 border border-navy/10 bg-white p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-navy/70">Your tracking code</p>
            <p className="mt-3 inline-block border border-navy/20 bg-ivory px-5 py-3 font-mono text-xl font-semibold tracking-widest text-navy">
              {reference}
            </p>
            <p className="mt-4 text-sm text-navy/70">
              Save it — use it with your email address to check your enquiry&rsquo;s status at any time.
            </p>
            <p className="mt-4">
              <Link href="/track" className="font-medium text-forest underline-offset-4 hover:underline">
                Check status →
              </Link>
            </p>
          </div>
        ) : null}
        <div className="mt-10">
          <ButtonLink href="/" variant="navy">Return to the homepage</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
