import Link from "next/link";
import { Section } from "@/components/ui/Section";

export function Introduction() {
  return (
    <Section labelledBy="intro-heading">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <h2 id="intro-heading" className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.6rem]">
          An Ambition Built for the Long Term
        </h2>
        <div className="max-w-xl space-y-5 text-[1.05rem] leading-[1.75] text-navy/85">
          <p>
            Mountainpick Africa is being established as a parent holding company rather than a single operating
            business. Its purpose is to identify promising opportunities, establish commercially viable enterprises,
            and provide the ownership, discipline and oversight those enterprises need to endure.
          </p>
          <p>
            Beginning in Rwanda, the group intends to develop businesses across Africa and, in time, internationally.
            It is privately owned and founder-controlled, which allows decisions to be made with patience and a long
            horizon.
          </p>
          <p>
            <Link href="/about" className="font-medium text-forest underline underline-offset-4 hover:text-navy">
              About Mountainpick Africa
            </Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
