import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Prose, ProseBlock } from "@/components/ui/Prose";

export const metadata = pageMetadata({
  title: "Terms and Conditions",
  description: "Website terms and marketplace rules for selling businesses, projects, software and programs through Mountainpick Africa.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms and Conditions" lead="Terms for using the Mountainpick Africa website." />
      <Section>
        <Prose>
          <p role="note" className="border-l-2 border-gold bg-ivory-200 px-5 py-4 text-sm leading-relaxed">
            Initial version. These terms have not yet been reviewed by a legal adviser.
          </p>
          <ProseBlock title="Use of this website">
            <p>
              By using this website you agree to these terms. If you do not agree, please do not use the website.
              The website is provided for general information about Mountainpick Africa.
            </p>
          </ProseBlock>
          <ProseBlock title="Information on this website">
            <p>
              Mountainpick Africa is being established. Statements about its plans, ambitions and areas of interest
              describe intentions and are not commitments, forecasts or offers. Nothing here is an offer to sell or a
              solicitation to buy any security or investment, or financial, legal or professional advice.
            </p>
          </ProseBlock>
          <ProseBlock title="Intellectual property">
            <p>
              The content, name, logo and design of this website belong to Mountainpick Africa or its licensors. You
              may view the site for personal or internal business purposes, but may not copy or reuse its content or
              branding without written permission.
            </p>
          </ProseBlock>
          <ProseBlock title="Enquiries">
            <p>
              Submitting an enquiry does not create a business relationship or any obligation on either side. Please
              do not send confidential or sensitive information through the enquiry form.
            </p>
          </ProseBlock>
          <ProseBlock title="Marketplace listings">
            <p>
              Only businesses, projects, software and programs may be sold on this platform. All other listings will
              be removed. By submitting a listing, you confirm that you own what is being offered or have authority
              to sell it. Mountainpick Africa may review, reject, hide or remove listings that do not meet these
              requirements.
            </p>
          </ProseBlock>
          <ProseBlock title="Limitation of liability">
            <p>
              We aim to keep the website accurate and available, but provide it as is and, to the extent permitted
              by law, are not liable for loss arising from its use or from reliance on its content.
            </p>
          </ProseBlock>
          <ProseBlock title="Changes">
            <p>We may update these terms from time to time. The current version is the one published on this page.</p>
          </ProseBlock>
        </Prose>
      </Section>
    </>
  );
}
