import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...siteConfig.nav.map((n) => n.href), ...siteConfig.legalNav.map((n) => n.href)];
  return paths.map((p) => ({ url: `${siteConfig.url}${p === "/" ? "" : p}` }));
}
