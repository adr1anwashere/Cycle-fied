import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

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
          padding: "64px 72px",
          background: "linear-gradient(180deg, #8FD3F4 0%, #BFE9DB 55%, #DDF3D5 100%)",
          color: "#1F2A5A",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "24px",
              background: "#0F7A66",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: "26px",
              fontWeight: 800,
            }}
          >
            C
          </div>
          <span style={{ fontSize: "32px", fontWeight: 800 }}>Cyclefied</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#2F3B6B" }}>
            Wait before you toss
          </div>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 800,
              lineHeight: 1.05,
              color: "#1F2A5A",
            }}
          >
            Don&apos;t throw it yet.
          </div>
          <div style={{ fontSize: "30px", fontWeight: 600, color: "#2F3B6B" }}>
            Snap a photo to see whether to repair, donate, sell, recycle, or toss it.
          </div>
        </div>

        <div style={{ fontSize: "22px", fontWeight: 700, color: "#0F7A66" }}>
          cycle-fied.vercel.app
        </div>
      </div>
    ),
    { ...size }
  );
}
