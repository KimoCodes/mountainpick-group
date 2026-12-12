import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Prose, ProseBlock } from "@/components/ui/Prose";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Mountainpick Africa handles personal information submitted through this website.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" lead="How personal information submitted through this website is handled." />
      <Section>
        <Prose>
          <p role="note" className="border-l-2 border-gold bg-ivory-200 px-5 py-4 text-sm leading-relaxed">
            Initial version. This policy has not yet been reviewed by a legal adviser and will be reviewed against
            applicable law before the website is published.
          </p>
          <ProseBlock title="Who we are">
            <p>
              This website is operated by Mountainpick Africa, a holding group that is being established in Rwanda
              (registration in progress). Legal entity details will be added once registration is complete.
            </p>
          </ProseBlock>
          <ProseBlock title="Information we collect">
            <p>
              When you submit the enquiry form we collect your full name, organisation (if provided), business email
              address, enquiry category, subject, message, and your confirmation that you have read this policy.
            </p>
            <p>
              Our hosting arrangements may also record standard technical information, such as IP address, browser
              type and pages requested, in server logs for security and reliability purposes. This website does not
              use advertising trackers.
            </p>
          </ProseBlock>
          <ProseBlock title="How we use it">
            <p>
              We use enquiry information only to read and respond to your enquiry, to assess potential partnerships
              or proposals you raise, and to keep a record of correspondence. We use technical information to keep
              the website secure and working. We do not sell personal information.
            </p>
          </ProseBlock>
          <ProseBlock title="Retention">
            <p>
              We keep enquiries only for as long as needed for the purposes above. A specific retention period will
              be confirmed after legal review.
            </p>
          </ProseBlock>
          <ProseBlock title="Security">
            <p>
              We take reasonable technical and organisational steps to protect the information we receive. No method
              of transmission or storage is completely secure, so we cannot guarantee absolute security.
            </p>
          </ProseBlock>
          <ProseBlock title="Your choices">
            <p>
              You may ask to see, correct or delete the personal information you have sent us, subject to applicable
              law. Please use the <Link href="/contact" className="underline underline-offset-4">contact page</Link>{" "}
              and mark your message as a privacy request.
            </p>
          </ProseBlock>
          <ProseBlock title="Changes to this policy">
            <p>We may update this policy as the group and the website develop. The current version will always appear on this page.</p>
          </ProseBlock>
        </Prose>
      </Section>
    </>
  );
}
