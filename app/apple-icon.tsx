import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B2A7B" }}>
        <svg width="120" height="120" viewBox="0 0 40 40" fill="none">
          <path
            d="M4 7h32M20 7v14M8 33l12-12 12 12M13.5 27h13"
            stroke="#6FAEFF"
            strokeWidth="3"
            strokeLinejoin="miter"
            strokeLinecap="butt"
          />
        </svg>
      </div>
    ),
    { ...size },
  );
}
