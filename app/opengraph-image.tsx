import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Vidiya Setu — School chalana ab simple hai";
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
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="5.2" r="1.5" fill="#2563EB" />
              <path d="M3.5 14 Q12 7 20.5 14" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="7.5" y1="11.5" x2="7.5" y2="18" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
              <line x1="12" y1="9" x2="12" y2="18" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
              <line x1="16.5" y1="11.5" x2="16.5" y2="18" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
              <line x1="2.5" y1="18" x2="21.5" y2="18" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, opacity: 0.95, display: "flex" }}>Vidiya Setu</div>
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
          <div style={{ display: "flex" }}>vidiyasetu.school</div>
        </div>
      </div>
    ),
    size
  );
}
