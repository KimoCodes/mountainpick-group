import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

/** Builds full per-page metadata. Page-level openGraph replaces the layout default, so each page sets its own. */
export function pageMetadata({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} | ${siteConfig.tagline}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: siteConfig.name, title: fullTitle, description, url: path, locale: "en" },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
