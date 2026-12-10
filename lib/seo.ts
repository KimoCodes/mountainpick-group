import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

// The file-convention opengraph-image is only applied when openGraph.images is
// unset — page-level openGraph objects replace it, so every page sets it here.
const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}: ${siteConfig.tagline}`,
} as const;

/** Builds full per-page metadata. Page-level openGraph replaces the layout default, so each page sets its own. */
export function pageMetadata({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} | ${siteConfig.tagline}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: siteConfig.name, title: fullTitle, description, url: path, locale: "en", images: [ogImage] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [ogImage.url] },
  };
}
