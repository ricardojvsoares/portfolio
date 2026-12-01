import { ImageResponse } from "next/og";

import { getProfile } from "@/lib/content";

export const alt = "Ricardo Soares — Full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          justifyContent: "space-between",
          padding: 72,
          background: "#0a0f14",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(61,220,151,0.22), transparent 45%)",
          color: "#e6edf3",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 88,
            height: 88,
            borderRadius: 18,
            border: "3px solid rgba(61,220,151,0.5)",
            color: "#3ddc97",
            fontSize: 40,
            fontWeight: 700,
          }}
        >
          RJ
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3 }}>{profile.name}</div>
          <div style={{ marginTop: 12, fontSize: 36, color: "#3ddc97", fontFamily: "monospace" }}>
            {`> ${profile.role}`}
          </div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#8d9cab", maxWidth: 960 }}>
            {profile.headline}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
