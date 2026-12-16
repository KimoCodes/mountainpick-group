import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { HomeIntro } from "@/components/intro/HomeIntro";
import { Hero } from "@/components/sections/Hero";
import { ThreeWays } from "@/components/sections/ThreeWays";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { FeaturedSoftware, type FeaturedListing } from "@/components/sections/FeaturedSoftware";
import { HomeClosing } from "@/components/sections/HomeClosing";
import { listPublishedListings } from "@/lib/listings";
import { formatPrice } from "@/lib/listing-validation";

export const metadata = pageMetadata({ description: siteConfig.description, path: "/" });

/** Pre-paint: marks the document as JS-on (scroll reveals stay hidden until then)
 *  and marks first visits (motion allowed) so the intro is visible from the
 *  first frame; repeat visits and reduced-motion users never see it. */
const introInit = `document.documentElement.classList.add("ta-js");try{if(!sessionStorage.getItem("ta-intro-v1")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play";sessionStorage.setItem("ta-intro-v1","1")}}catch(e){}`;

const SOFTWARE_CATEGORY = "Software and programs";

export default async function HomePage() {
  const softwareListings = await listPublishedListings({ q: "", category: SOFTWARE_CATEGORY, kind: null });

  const featured: FeaturedListing[] = softwareListings.slice(0, 3).map((listing) => ({
    slug: listing.slug,
    title: listing.title,
    summary: listing.summary,
    price: formatPrice(listing.price, listing.currency),
    featured: listing.featured,
    sold: listing.status === "SOLD",
    product: listing.kind === "PRODUCT",
    cover: listing.coverImage ?? listing.images[0]?.url ?? null,
    alt: listing.images[0]?.alt || `${listing.title} listing`,
  }));

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introInit }} />
      <HomeIntro>
        <Hero />
      </HomeIntro>
      <ThreeWays />
      <HowItWorks />
      <FeaturedSoftware listings={featured} />
      <HomeClosing />
    </>
  );
}
