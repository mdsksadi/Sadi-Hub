import { ImageResponse } from "next/og";

export const alt = "Sadi Hub — portfolio and writing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "flex-start",
        background:
          "linear-gradient(135deg, #042f2e 0%, #0f766e 55%, #115e59 100%)",
        color: "#f0fdfa",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui, -apple-system, sans-serif",
        height: "100%",
        justifyContent: "center",
        padding: "80px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "center",
          display: "flex",
          fontSize: 28,
          fontWeight: 700,
          gap: 20,
          letterSpacing: "0.02em",
        }}
      >
        <span
          style={{
            alignItems: "center",
            background: "#f0fdfa",
            borderRadius: 20,
            color: "#0f766e",
            display: "flex",
            fontSize: 40,
            height: 72,
            justifyContent: "center",
            width: 72,
          }}
        >
          S
        </span>
        Sadi Hub
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 74,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
          marginTop: 56,
          maxWidth: 900,
        }}
      >
        Portfolio, experience and writing by Sadi.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 26,
          marginTop: 36,
          opacity: 0.8,
        }}
      >
        Projects · Experience · Finance · Blog
      </div>
    </div>,
    size,
  );
}
