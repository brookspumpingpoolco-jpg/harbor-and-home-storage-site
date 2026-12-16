import { ImageResponse } from "next/og";

export const alt = "Harbor & Home Storage in Clinton, Tennessee";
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
          background: "#f4efe6",
          color: "#16202b",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#1d4e5f" }}>HARBOR & HOME STORAGE</div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 0.95, maxWidth: 900 }}>A quieter kind of storage.</div>
        <div style={{ display: "flex", fontSize: 32, color: "#3d4a57" }}>Clinton, Tennessee</div>
      </div>
    ),
    { ...size },
  );
}
