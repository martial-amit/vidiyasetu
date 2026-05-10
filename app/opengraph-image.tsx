import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Saarthi — School chalana ab simple hai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Dynamic Open Graph image generated at the edge. Used by Next.js for / pages.
 * No external font fetch — keeps cold start fast.
 */
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 50%, #4338CA 100%)",
          color: "white",
          padding: 80,
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        {/* Decorative grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle at 100% 0%, rgba(255,255,255,0.18) 0%, transparent 60%)," +
              "radial-gradient(circle at 0% 100%, rgba(168,85,247,0.35) 0%, transparent 60%)",
          }}
        />

        {/* Brand pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            position: "relative",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#2563EB",
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 1.5,
            }}
          >
            S
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, opacity: 0.95, display: "flex" }}>Saarthi</div>
        </div>

        {/* Headline */}
        <div
          style={{
            position: "relative",
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex" }}>School chalana ab</div>
            <div style={{ display: "flex" }}>simple hai.</div>
          </div>
          <div style={{ fontSize: 26, opacity: 0.85, maxWidth: 880 }}>
            Attendance, fees, homework, results — sab ek jagah,
            bilkul WhatsApp jitna easy.
          </div>
        </div>

        {/* Bottom row */}
        <div
          style={{
            position: "relative",
            marginTop: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: 0.85,
            fontSize: 18,
          }}
        >
          <div style={{ display: "flex", gap: 24 }}>
            <span>200+ schools</span>
            <span>·</span>
            <span>Hindi + English</span>
            <span>·</span>
            <span>3 months free</span>
          </div>
          <div style={{ display: "flex" }}>saarthi.school</div>
        </div>
      </div>
    ),
    size
  );
}
