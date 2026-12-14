import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { HomeIntro } from "@/components/intro/HomeIntro";
import { Hero } from "@/components/sections/Hero";
import { Introduction } from "@/components/sections/Introduction";
import { Philosophy } from "@/components/sections/Philosophy";
import { Interests } from "@/components/sections/Interests";
import { HoldingModel } from "@/components/sections/HoldingModel";
import { Values } from "@/components/sections/Values";
import { Partnerships } from "@/components/sections/Partnerships";
import { ClosingCta } from "@/components/sections/ClosingCta";

export const metadata = pageMetadata({ description: siteConfig.description, path: "/" });

/** Pre-paint: marks first visits (motion allowed) so the intro is visible from the
 *  first frame; repeat visits and reduced-motion users never see it. */
const introInit = `try{if(!sessionStorage.getItem("ta-intro-v1")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play";sessionStorage.setItem("ta-intro-v1","1")}}catch(e){}`;

export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introInit }} />
      <HomeIntro>
        <Hero />
      </HomeIntro>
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
