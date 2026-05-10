import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saarthi · School OS",
    short_name: "Saarthi",
    description: "Attendance, fees, homework, results — sab WhatsApp jitna easy.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563EB",
    orientation: "portrait",
    icons: [
      // Start with a single SVG icon; add proper PNGs in /public when art is ready.
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    categories: ["education", "productivity", "utilities"],
    lang: "en-IN",
  };
}
