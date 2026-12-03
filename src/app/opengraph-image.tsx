import { ImageResponse } from "next/og";

import { getProfile } from "@/lib/content";

export const alt = "Ricardo Soares, full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The Studio palette as sRGB, since the image renderer has no access to the CSS tokens.
const paper = "#f3f7f8";
const ink = "#0b1524";
const ink2 = "#38434f";
const accent = "#ea7a2c";
const dot = "rgba(11,21,36,0.16)";

export default async function OpengraphImage() {
  const profile = await getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          background: paper,
          backgroundImage: `radial-gradient(circle at 1px 1px, ${dot} 1px, transparent 1.4px)`,
          backgroundSize: "24px 24px",
          color: ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ fontSize: 120, letterSpacing: -4, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ height: 1, background: accent, marginTop: 10 }} />
        </div>
        <div style={{ marginTop: 36, fontSize: 32, lineHeight: 1.35, color: ink2, maxWidth: 900 }}>
          {profile.headline}
        </div>
      </div>
    ),
    size,
  );
}
