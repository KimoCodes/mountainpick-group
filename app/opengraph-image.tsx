import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#152D3C",
          color: "#F1EFE9",
          padding: "72px 80px",
        }}
      >
        <svg width="96" height="96" viewBox="0 0 40 40" fill="none">
          <path
            d="M5 33V7l10.5 14L26 7v26M26 7h6a6.5 6.5 0 0 1 0 13h-6"
            stroke="#D0B783"
            strokeWidth="3"
            strokeLinejoin="miter"
          />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -1 }}>{siteConfig.name}</div>
          <div style={{ marginTop: 16, fontSize: 36, color: "#D0B783" }}>{siteConfig.tagline}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
