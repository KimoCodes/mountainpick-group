import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#152D3C" }}>
        <svg width="120" height="120" viewBox="0 0 40 40" fill="none">
          <path d="M5 33V7l10.5 14L26 7v26M26 7h6a6.5 6.5 0 0 1 0 13h-6" stroke="#D0B783" strokeWidth="3" strokeLinejoin="miter" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
