import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <Section>
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Thank you for your enquiry</h1>
        <p className="mt-6 text-lg leading-relaxed text-navy/80">
          Your message has been received by Mountainpick Africa and will be reviewed. Where a reply is appropriate,
          it will be sent to the email address you provided.
        </p>
        <div className="mt-10">
          <ButtonLink href="/" variant="navy">Return to the homepage</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
