import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { Hero } from "@/components/sections/Hero";
import { Introduction } from "@/components/sections/Introduction";
import { Philosophy } from "@/components/sections/Philosophy";
import { Interests } from "@/components/sections/Interests";
import { HoldingModel } from "@/components/sections/HoldingModel";
import { Values } from "@/components/sections/Values";
import { Partnerships } from "@/components/sections/Partnerships";
import { ClosingCta } from "@/components/sections/ClosingCta";

export const metadata = pageMetadata({ description: siteConfig.description, path: "/" });

export default function HomePage() {
  return (
    <>
      <Hero />
      <Introduction />
      <Philosophy />
      <Interests />
      <HoldingModel />
      <Values />
      <Partnerships />
      <ClosingCta />
    </>
  );
}
