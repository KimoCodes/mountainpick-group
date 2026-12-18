import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    "/",
    "/founder",
    `/founder/${siteConfig.founder.slug}`,
    `/founder/${siteConfig.coFounder.slug}`,
    ...siteConfig.nav.map((n) => n.href),
    ...siteConfig.legalNav.map((n) => n.href),
  ];
  const entries: MetadataRoute.Sitemap = paths.map((p) => ({ url: `${siteConfig.url}${p === "/" ? "" : p}` }));

  // Published project detail pages (graceful when the database is unreachable at build time).
  try {
    const { listPublishedSlugs } = await import("@/lib/projects");
    const projects = await listPublishedSlugs();
    entries.push(
      ...projects.map((p) => ({
        url: `${siteConfig.url}/projects/${p.slug}`,
        lastModified: p.updatedAt,
      })),
    );
  } catch {
    // Static routes are still listed; detail pages are re-added on the next build with a live database.
  }

  // Published buy & sell listing pages.
  try {
    const { listPublishedListingSlugs } = await import("@/lib/listings");
    const listings = await listPublishedListingSlugs();
    entries.push(
      ...listings.map((l) => ({
        url: `${siteConfig.url}/buy-sell/${l.slug}`,
        lastModified: l.updatedAt,
      })),
    );
  } catch {
    // Same graceful fallback as projects.
  }

  // Published team member profiles.
  try {
    const { listPublishedTeamMemberSlugs } = await import("@/lib/team-members");
    const members = await listPublishedTeamMemberSlugs();
    entries.push(
      ...members.map((member) => ({
        url: `${siteConfig.url}/team/${member.slug}`,
        lastModified: member.updatedAt,
      })),
    );
  } catch {
    // Static routes are still listed; profiles are re-added on the next build with a live database.
  }

  return entries;
}
