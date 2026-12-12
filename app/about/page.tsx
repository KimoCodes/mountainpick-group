import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { Prose, ProseBlock } from "@/components/ui/Prose";
import { ClosingCta } from "@/components/sections/ClosingCta";

export const metadata = pageMetadata({
  title: "About Us",
  description: "Who Mountainpick Africa is, why it is being established, and the vision behind the group.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Mountainpick Africa"
        lead="An independent holding group being established to create, own and develop businesses over the long term."
      />
      <Section>
        <Prose>
          <ProseBlock title="Who we are">
            <p>
              Mountainpick Africa is a privately owned holding group that is currently being established, with company
              registration in progress. It is designed as a parent organisation rather than a single operating
              business: its role is to originate, own and oversee enterprises across industries it considers
              promising.
            </p>
          </ProseBlock>
          <ProseBlock title="Why the group is being established">
            <p>
              Strong businesses are rarely accidents. They come from careful choices about opportunity, structure,
              people and governance, made before and after launch. Mountainpick Africa is being established to bring
              that discipline to enterprise creation, with ownership that is patient and accountable.
            </p>
          </ProseBlock>
          <ProseBlock title="Vision">
            <p>
              To build a group of well-governed, enduring businesses that create lasting value, beginning in Rwanda
              and extending across Africa and beyond.
            </p>
          </ProseBlock>
          <ProseBlock title="Mission">
            <p>
              To identify opportunity, establish sound enterprises, and give them the structure, oversight and
              support to grow responsibly.
            </p>
          </ProseBlock>
          <ProseBlock title="Ownership philosophy">
            <p>
              Mountainpick Africa is privately owned and founder-controlled. That independence allows the group to
              take a long view, to commit to decisions that pay off over years rather than quarters, and to hold
              itself to its own standards of accountability.
            </p>
          </ProseBlock>
          <ProseBlock title="Long-term ambition">
            <p>
              The group starts in Rwanda. Its ambition is to develop businesses across Africa and, in time, to
              operate internationally. These are intentions, and the group will report progress only when there is
              verified progress to report.
            </p>
          </ProseBlock>
        </Prose>
      </Section>
      <ClosingCta />
    </>
  );
}
