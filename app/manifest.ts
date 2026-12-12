import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "Mountainpick Africa",
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    background_color: "#F1EFE9",
    theme_color: "#152D3C",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
