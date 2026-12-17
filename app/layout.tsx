// import type { Metadata, Viewport } from "next";
// import "@/styles/globals.css";
// import { headingFont, bodyFont } from "@/lib/fonts";
// import { Header } from "@/components/layout/Header";
// import { Footer } from "@/components/layout/Footer";
// import { siteConfig } from "@/lib/site-config";
// import { OrganizationJsonLd } from "@/components/seo/JsonLd";

// export const metadata: Metadata = {
//   metadataBase: new URL(siteConfig.url),
//   title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
//   description: siteConfig.description,
//   applicationName: siteConfig.name,
//   alternates: { canonical: "/" },
//   openGraph: {
//     type: "website",
//     siteName: siteConfig.name,
//     title: `${siteConfig.name} | ${siteConfig.tagline}`,
//     description: siteConfig.description,
//     url: "/",
//     locale: "en",
//   },
//   twitter: { card: "summary_large_image" },
// };

// export const viewport: Viewport = { themeColor: "#152D3C" };

// export default function RootLayout({ children }: { children: React.ReactNode }) {
//   // suppressHydrationWarning: the home intro's pre-paint script sets data-intro before React hydrates.
//   return (
//     <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
//       <body>
//         <a
//           href="#main"
//           className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-navy"
//         >
//           Skip to content
//         </a>
//         <Header />
//         <main id="main" tabIndex={-1} className="[&:focus]:outline-none">{children}</main>
//         <Footer />
//         <OrganizationJsonLd />
//       </body>
//     </html>
//   );
// }



import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@/styles/globals.css";
import { headingFont, bodyFont } from "@/lib/fonts";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HideOnStandalonePages } from "@/components/layout/HideOnStandalonePages";
import { siteConfig } from "@/lib/site-config";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
    locale: "en",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#152D3C" };

/** Runs before hydration so the home intro can be visible in the first frame. */
const introInit = `if(window.location.pathname==="/"){document.documentElement.classList.add("ta-js");try{if(!sessionStorage.getItem("ta-intro-v1")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="play";sessionStorage.setItem("ta-intro-v1","1")}}catch(e){}}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning: the home intro's pre-paint script sets data-intro before React hydrates.
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-navy"
        >
          Skip to content
        </a>
        {/* Header hides itself on standalone pages (see lib/chrome-routes.ts). */}
        <Header />
        <main id="main" tabIndex={-1} className="[&:focus]:outline-none">{children}</main>
        <HideOnStandalonePages>
          <Footer />
        </HideOnStandalonePages>
        <OrganizationJsonLd />
        <Script id="home-intro-init" strategy="beforeInteractive">
          {introInit}
        </Script>
      </body>
    </html>
  );
}